/**
 * 串口服务——serialport npm 包封装（E5.8#26：单口 → 多口通道 Map 化）
 *
 * E1 步 2：替代 Tauri Rust `src-tauri/src/serial.rs`。
 * 逐函数映射 Rust 实现，保留所有 48 个 bug 的修复成果。
 *
 * E5.8#26（Phase 6 多串口，设计 → ../../docs/02-Electron架构/归一化基建/多串口/01-多串口设计.md）：
 *   - 单口模型（七字段）→ `Map<portName, PortState>` 多口模型——端口共存（D1）
 *   - 删「openPort 先关旧口」顶替语义（S2——单口监视器专属假设，长在壳里的历史债务）
 *   - 同口二开拒绝（D8——不自动关先开者，OS 驱动层排他，服务层显式仲裁）
 *   - 请求面加可选 portName（D2——缺省 = 唯一打开口：0 口抛「串口未打开」/ ≥2 口抛歧义，失败可见性）
 *   - getStatus 双形态（D5——无参 SerialStatus[] 全口 / 有参单口快照，F5 遍历恢复）
 *   - ownerPluginId 资源归属 + closePortsByOwner 卸载连坐（D8——S16 补洞）
 *
 * 关键行为（保留既有修复成果，全部不变）：
 *   - 读错误休眠 100ms，不忙循环（H1 修复）
 *   - GBK/Shift-JIS **发送编码**支持（B61 修复，iconv-lite）——接收解码已归插件（D2）
 *   - 打开时清空硬件输入缓冲区（丢弃闭口期间陈旧数据）
 *   - 原始字节即时推送（D1：壳只在读写边界打 dir，不解码、不拆行——行/会话/缓冲全归插件）
 *   - isClosing 标志防止关闭期间读取竞态（E5.8#26：每口独立——防 A 口关闭期间 B 口数据被 isClosing 丢弃）
 *
 * 安全模型：
 *   - 硬件所有权在主进程 = 物理必然（preload 沙箱无 Node 权限——插件无串口代码路径）
 *   - callbacks 单例广播（所有口共用），载荷 portName 区分（E5.8#28）
 */

import { SerialPort } from 'serialport';
import * as iconv from 'iconv-lite';
// E5.7#97：OpenPortConfig/SerialStatus 归口 src/core/types/ipc/serial.ts（preload/API 三端同源）
// E5.8#28：推流面载荷 SerialDataPayload/SerialStatsPayload/SerialSystemPayload 同源（callbacks 载荷对象化）
import type {
  OpenPortConfig, SerialStatus,
  SerialDataPayload, SerialStatsPayload, SerialSystemPayload,
} from '../../src/core/types/ipc/serial';
import { deviceSessions } from './deviceSession/index.js';
import type { DeviceHandle } from './deviceSession/transport.js';

// ── 类型 ──

interface PortInfo {
  name: string;
  description: string;
}

/** E5.8#26 D4——每个打开端口的独立状态。四字段内聚（isClosing/port 各口独立，
 *  防 A 口关闭期间 B 口数据被 isClosing 丢弃）+ ownerPluginId（D8 资源归属，卸载连坐）。
 *  portName 冗余存于状态内——Map key 与状态自含一致，防改 key 时丢（设计 D4 六字段含 portName）。
 *  D1：接收侧不再有行缓冲/编码态——字节一到就带 dir 推给插件。 */
interface PortState {
  port: SerialPort;
  isClosing: boolean;
  portName: string;
  baudRate: number;
  /** 控制线当前逻辑电平——open 时按构造配置初始化为 {dtr:false, rts:false}（hupcl:false / rtscts:false）。
   *  幂等判据：值没变就**不发** SET_CONTROL_LINE_STATE——DAPLink 这类 CDC 桥每收到一次控制线请求
   *  就复位一次目标板，插件开完口再「补发一次 false」= 开一次口重启一次板子。 */
  lineState: { dtr: boolean; rts: boolean };
}

/** 未声明归属的口（壳/无主打开）——注册表要求 owner 非空；连坐名单要把它排除 */
const SERIAL_UNOWNED = '__shell__';

// E5.8#2：SerialStatus re-export 已删（消费方直引 src/core/types/ipc/serial 正源）
// E5.8#28：三回调载荷对象化——portName = 路由键（D6——下游按口路由的前提，推流源头不带口名 = 下游无法路由）
interface SerialCallbacks {
  onData: (payload: SerialDataPayload) => void;
  onStats: (payload: SerialStatsPayload) => void;
  onSystem: (payload: SerialSystemPayload) => void;
}

// ── 发送编码（对标 Rust send_text）——接收侧无解码器（D1/D2）──

function encodeText(text: string, encoding: string): Buffer {
  switch (encoding) {
    case 'GBK':
    case 'GB2312':
      return iconv.encode(text, 'gbk');
    case 'Shift-JIS':
      return iconv.encode(text, 'shift_jis');
    default:
      return Buffer.from(text, 'utf-8');
  }
}

// ── 串口服务单例（通道范式：串口 = 第一条通用资源通道，设备协议永远在插件）──

class SerialService {
  /** E5.8#26 D4——多口状态：portName → PortState。端口共存（D1），硬件所有权在主进程。 */
  private ports = new Map<string, PortState>();
  private callbacks: SerialCallbacks | null = null;

  /** Block 3a：serial 是第一个 transport——只管开/关/探在不在，会话生命周期归 deviceSessions */
  constructor() {
    deviceSessions.registerTransport({
      id: 'serial',
      open: (deviceKey, params) => this.openTransport(deviceKey, params),
      probe: async (deviceKey) => (await this.listPorts()).some((p) => p.name === deviceKey),
    });
  }

  /** 注册事件回调——serial-handlers 在初始化时调用 */
  setCallbacks(cb: SerialCallbacks): void {
    this.callbacks = cb;
  }

  // ── 枚举串口列表（对标 Rust list_ports）──

  async listPorts(): Promise<PortInfo[]> {
    const ports = await SerialPort.list();
    return ports.map((p) => ({
      name: p.path,
      description: p.manufacturer || p.serialNumber || p.path,
    }));
  }

  // ── E5.8#26 D2——唯一口语义解析 ──

  /** 解析操作目标口：有 portName → 精确取（不存在抛「串口未打开」）；缺省 → 唯一打开口
   *  （0 口抛「串口未打开」/ ≥2 口抛「多串口已打开，请指定 portName」）。
   *  静默选错口比报错更糟——失败可见性（uninstall-bug-recurring 教训）。 */
  private getPort(portName?: string): PortState {
    if (portName) {
      const state = this.ports.get(portName);
      if (!state) throw new Error('串口未打开');
      return state;
    }
    if (this.ports.size === 0) throw new Error('串口未打开');
    if (this.ports.size > 1) throw new Error('多串口已打开，请指定 portName');
    return this.ports.values().next().value!;
  }

  // ── 状态查询（对标 Rust get_serial_status，F5 刷新用）──

  /** E5.8#26 D5 双形态：无参 → SerialStatus[]（全部打开口，空数组 = 全关）；有参 → 单口快照。
   *  F5 Hot Exit 按会话创建序遍历恢复（E5.8#27 消费）。 */
  getStatus(): SerialStatus[];
  getStatus(portName: string): SerialStatus;
  getStatus(portName?: string): SerialStatus[] | SerialStatus {
    if (portName) {
      const s = this.getPort(portName);
      return { isOpen: s.port.isOpen, portName: s.portName, baudRate: s.baudRate };
    }
    return [...this.ports.values()].map((s) => ({
      isOpen: s.port.isOpen,
      portName: s.portName,
      baudRate: s.baudRate,
    }));
  }

  // ── 打开串口（对标 Rust open_port）──

  /** E5.8#26 D1/D8——端口共存（不再先关旧口）；同口已开 → 拒绝 + 错误提示
   *  （自动关先开者 = 别的标签页数据丢失；Windows 驱动层本来也排他）。
   *  ownerPluginId 由插件 openPort 时自声明（壳不猜——pool WCV 多插件同 JS 上下文，
   *  主进程无法从 sender 识别插件，字段是唯一可靠归属声明）。 */
  async openPort(cfg: OpenPortConfig): Promise<void> {
    const existing = this.ports.get(cfg.portName);
    if (existing) {
      if (existing.port.isOpen) {
        const msg = `串口 ${cfg.portName} 已被打开`;
        this.callbacks?.onSystem({ portName: cfg.portName, message: msg, type: 'error' });
        throw new Error(msg);
      }
      // 🔴 2026-11-25 实测：Map 有但句柄已死 = 僵尸——先摘账再开（会话表在注册表里，acquire 会处理 stale）
      this.ports.delete(cfg.portName);
    }
    // Block 3a：生命周期交注册表；transport.open 负责真正的打开与读循环。
    // owner 缺省用哨兵（壳/无主打开）——连坐名单会排除它。
    await deviceSessions.acquire({
      deviceKey: cfg.portName,
      transport: 'serial',
      ownerPluginId: cfg.ownerPluginId || SERIAL_UNOWNED,
      params: cfg as unknown as Record<string, unknown>,
    });
  }

  /** serial transport 的 open——真正的句柄建立（只在注册表判定「该开」后被调用） */
  private async openTransport(deviceKey: string, params: Record<string, unknown>): Promise<DeviceHandle> {
    const cfg = params as unknown as OpenPortConfig;
    const dataBits = cfg.dataBits ?? 8;
    const stopBits = cfg.stopBits ?? 1;
    const parity = cfg.parity ?? 'none';

    const state: PortState = {
      port: new SerialPort({
        path: deviceKey,
        baudRate: cfg.baudRate,
        dataBits: dataBits as 8 | 7 | 6 | 5,
        stopBits: stopBits as 1 | 2,
        parity: parity as 'none' | 'even' | 'odd' | 'mark' | 'space',
        autoOpen: false,
        // 🔴 hupcl=false：serialport 默认 true，Windows 打开口即 DTR_CONTROL_ENABLE、关闭时再丢 DTR——
        // 这一对沿会触发 CH340/DAPLink 的一键下载/复位电路，表现为「一开串口板子就重启」。
        // 壳只负责开/关/读写；DTR/RTS 由插件显式 setDtr/setRts（复位命令）控制，不在 open 时擅自动线。
        hupcl: false,
      }),
      isClosing: false,
      portName: deviceKey,
      baudRate: cfg.baudRate,
      // 与上面构造参数一致：hupcl:false ⇒ DTR 未使能；rtscts 未开 ⇒ RTS 未使能
      lineState: { dtr: false, rts: false },
    };

    await new Promise<void>((resolve, reject) => {
      state.port.open((err) => {
        if (err) {
          const msg = `串口打开失败：${err.message}`;
          this.callbacks?.onSystem({ portName: deviceKey, message: msg, type: 'error' });
          reject(new Error(msg));
        } else {
          resolve();
        }
      });
    });

    // 清空硬件输入缓冲区——丢弃闭口期间积累的陈旧数据（对标 Rust port.clear）
    await new Promise<void>((resolve) => {
      state.port.flush(() => resolve());
    });

    this.ports.set(deviceKey, state);
    this.startReadLoop(state);

    this.callbacks?.onSystem({ portName: deviceKey, message: `---- 已打开串行端口 ${deviceKey} ----`, type: 'status' });

    // 权威态永远问真句柄（⛔ 缓存 open）
    return {
      isOpen: () => state.port.isOpen,
      close: () => this.closeHandle(deviceKey),
    };
  }

  // ── 读循环（对标 Rust read_loop——事件驱动替代轮询）──

  /** E5.8#26——闭包捕获 PortState（现网 this.port 读 this 字段改参传 state）：
   *  每口独立 isClosing，防跨口串扰。
   *  D1：读口就是壳的边界——字节原样带 `dir:"rx"` 推给插件；不拆行、不解码、不缓冲。 */
  private startReadLoop(state: PortState): void {
    // serialport npm 事件驱动——比 Rust 的 100ms 轮询更高效
    state.port.on('data', (chunk: Buffer) => {
      if (state.isClosing) return;

      // RX 统计
      this.callbacks?.onStats({ portName: state.portName, rx: chunk.length });

      // D1：原始字节透传——方向由壳的读口边界决定（解码/拼行/会话归插件）
      this.callbacks?.onData({
        portName: state.portName,
        dir: 'rx',
        data: new Uint8Array(chunk),
        at: Date.now(),
      });
    });

    // 错误处理——对标 Rust 读错误休眠 100ms
    // serialport 在底层处理超时，不会像 Rust 那样返回 Err
    state.port.on('error', (err: Error) => {
      if (state.isClosing) return;

      // E5.8#30.11（P1）：拔线/驱动错误——错误消息全局可见（范围含拔线，P1 拍板 §0.2）
      this.callbacks?.onSystem({
        portName: state.portName,
        message: `串口连接异常（可能已拔线）：${err.message}`,
        type: 'error',
      });
      console.error('[serial-service] 串口读错误:', err.message);
      // 🔴 2026-11-25 实测：拔线后 error 回调不回收句柄 ⇒ Map 里留死条目（open:true 撒谎、
      //    重开报「已被打开」）。此处**主动摘账并 close**（幂等），插回后由插件 reopen 恢复。
      state.isClosing = true;
      this.ports.delete(state.portName);
      try {
        state.port.close(() => {
          state.isClosing = false;
        });
      } catch {
        state.isClosing = false;
      }
      this.callbacks?.onSystem({
        portName: state.portName,
        message: `串口 ${state.portName} 已断开，句柄已释放（插回设备后可用 reopen 恢复）`,
        type: 'status',
      });
    });
  }

  // ── 关闭串口（对标 Rust close_port）──

  /** E5.8#26——可选 portName 经 getPort 解析（D2）；缺省唯一口语义：0 口抛「串口未打开」/ ≥2 口抛歧义。 */
  async closePort(portName?: string): Promise<void> {
    const state = this.getPort(portName);
    // Block 3a：先摘注册表账、再由 handle.close 放句柄（顺序即判据，幂等）
    const sessionId = deviceSessions.sessionIdFor(state.portName);
    if (sessionId) await deviceSessions.release(sessionId);
    else await this.closeHandle(state.portName);
  }

  /** transport 的 close——先摘本地账再放句柄（设备可能已断电，关闭错误忽略） */
  private async closeHandle(portName: string): Promise<void> {
    const state = this.ports.get(portName);
    if (!state) return; // 幂等：已摘
    state.isClosing = true;
    this.ports.delete(portName);
    if (!state.port.isOpen) {
      state.isClosing = false;
      return;
    }
    await new Promise<void>((resolve) => {
      state.port.close(() => resolve());
    });
    state.isClosing = false;
    this.callbacks?.onSystem({ portName, message: `---- 关闭串行端口 ${portName} ----`, type: 'status' });
  }

  // ── E5.8#26 D8——卸载连坐（主进程内部，非公开 API）──

  /** 当前端口 owner 去重集合——rescan 连坐回收判定用（loader 对比插件集合）。
   *  ownerPluginId 未声明的口（壳/无归属打开）不进集合——绝不因任何插件卸载被误关。 */
  getPortOwners(): string[] {
    return [...new Set(
      deviceSessions.sessions()
        .map((s) => s.ownerPluginId)
        .filter((id) => id && id !== SERIAL_UNOWNED),
    )];
  }

  /** 关闭指定插件打开的全部端口——卸载插件时回收其硬件资源（S16 补洞）。
   *  挂钩走 Phase 2 可逆注册主进程侧机制（#8 定案面），本方法只做资源回收。
   *  幂等：重复调用（插件主动关 + 连坐）对已删条目 no-op。 */
  async closePortsByOwner(pluginId: string): Promise<void> {
    // Block 3a：属主表只有注册表一份（⛔ 兩套）——release 幂等，逐条失败不阻断其余
    await deviceSessions.closeByOwner(pluginId);
  }

  /**
   * D1：写口就是壳的边界——写出去的字节一次落三件事（jscpd 唯一实现）：
   * ① 真正写口；② onStats 记 tx 增量；③ onData 带 `dir:'tx'` 回推（插件按 dir 区分回显与设备上报）。
   * `sendData` / `sendText` 只负责「字节怎么来」，⛔ 各拼一份回调面（两份会漂）。
   */
  private emitTxAndEcho(state: PortState, buf: Buffer): number {
    state.port.write(buf);
    const byteCount = buf.length;
    this.callbacks?.onStats({ portName: state.portName, tx: byteCount });
    this.callbacks?.onData({
      portName: state.portName,
      dir: 'tx',
      data: new Uint8Array(buf),
      at: Date.now(),
    });
    return byteCount;
  }

  // ── 发送字节（对标 Rust send_data）──

  /** 写口前共用守卫——取口 ＋ 未开即抛（`sendData`/`sendText` 单一实现） */
  private requireOpenPort(portName?: string): PortState {
    const state = this.getPort(portName);
    if (!state.port.isOpen) {
      throw new Error('串口未打开');
    }
    return state;
  }

  sendData(data: Buffer | number[], portName?: string): number {
    return this.emitTxAndEcho(this.requireOpenPort(portName), Buffer.isBuffer(data) ? data : Buffer.from(data));
  }

  // ── 发送文本（对标 Rust send_text）──

  sendText(text: string, encoding: string, portName?: string): number {
    return this.emitTxAndEcho(this.requireOpenPort(portName), encodeText(text, encoding));
  }

  // ── DTR / RTS 控制信号（对标 Rust set_dtr / set_rts）──

  /** 统一落线（幂等 + 两线一起下发）：
   *  - 值没变 ⇒ 直接返回，**不发** SET_CONTROL_LINE_STATE。CDC 桥（实测立创 DAPLink）收到一次
   *    控制线请求就复位一次目标板；插件每次开完口都会补发保存的握手值（默认 false/false），
   *    旧实现照发 ⇒ 用户明明把开关关着，开一次口板子还是重启一次。
   *  - 值变了 ⇒ 两条线一起下发：serialport 原生 set 对未指定字段按 false 处理，
   *    单字段调用会顺手把另一条线清掉（setDtr 顺手清 RTS）。
   *  - lineState 在 open 时初始化为 {dtr:false, rts:false}，与构造参数（hupcl:false / rtscts:false）一致。 */
  private async applyLineState(
    state: PortState,
    next: Partial<{ dtr: boolean; rts: boolean }>,
  ): Promise<void> {
    const dtr = next.dtr ?? state.lineState.dtr;
    const rts = next.rts ?? state.lineState.rts;
    if (dtr === state.lineState.dtr && rts === state.lineState.rts) return;

    const label = next.dtr === undefined ? 'RTS' : 'DTR';
    await new Promise<void>((resolve, reject) => {
      state.port.set({ dtr, rts }, (err) => {
        if (err) reject(new Error(`设置 ${label} 失败: ${err.message}`));
        else {
          state.lineState = { dtr, rts };
          resolve();
        }
      });
    });
  }

  async setDtr(enable: boolean, portName?: string): Promise<void> {
    const state = this.getPort(portName);
    if (!state.port.isOpen) throw new Error('串口未打开');
    await this.applyLineState(state, { dtr: enable });
  }

  async setRts(enable: boolean, portName?: string): Promise<void> {
    const state = this.getPort(portName);
    if (!state.port.isOpen) throw new Error('串口未打开');
    await this.applyLineState(state, { rts: enable });
  }
}

// 导出单例
export const serialService = new SerialService();
