/**
 * serial-service 服务层单测——E5.8#26 多口 Map 化行为验证。
 *
 * mock serialport（主进程硬件封装）——测纯服务层语义：
 *   端口共存（D1）/ 同口二开拒绝（D8）/ 唯一口语义（D2）/ getStatus 双形态（D5）/ 卸载连坐（D8）。
 * serialService 是模块单例——每用例 vi.resetModules() 重 import = 干净 Map，互不污染。
 */
import { describe, it, expect, beforeEach, vi } from "vitest";

// serialport mock——实例级 open/close/flush 状态机 + list 静态 + 事件发射（D1 原始字节断言用）。工厂内自含（vi.mock hoisted）。
vi.mock("serialport", () => {
  class MockSerialPort {
    static list = vi.fn(async () => []);
    static instances: MockSerialPort[] = [];
    static options: Array<Record<string, unknown>> = [];
    isOpen = false;
    private handlers = new Map<string, Array<(...args: unknown[]) => void>>();
    constructor(options: Record<string, unknown>) {
      MockSerialPort.instances.push(this);
      MockSerialPort.options.push(options);
    }
    open(cb: (err: Error | null) => void): void {
      this.isOpen = true;
      cb(null);
    }
    close(cb: (err: Error | null) => void): void {
      this.isOpen = false;
      cb(null);
    }
    flush(cb: () => void): void {
      cb();
    }
    write(): void {
      /* no-op */
    }
    setCalls: Array<Record<string, unknown>> = [];
    set(opts: Record<string, unknown>, cb: (err: Error | null) => void): void {
      this.setCalls.push(opts);
      cb(null);
    }
    on(ev: string, fn: (...args: unknown[]) => void): MockSerialPort {
      const list = this.handlers.get(ev) ?? [];
      list.push(fn);
      this.handlers.set(ev, list);
      return this;
    }
    emit(ev: string, ...args: unknown[]): void {
      for (const fn of this.handlers.get(ev) ?? []) fn(...args);
    }
  }
  return { SerialPort: MockSerialPort };
});

type SerialServiceModule = typeof import("./serial-service");
interface MockPort {
  emit: (ev: string, ...args: unknown[]) => void;
}
type SerialDataPayload = import("../../src/core/types/ipc/serial").SerialDataPayload;

let serialService: SerialServiceModule["serialService"];
let systems: string[];
let datas: SerialDataPayload[];
let mockPorts: MockPort[];

beforeEach(async () => {
  vi.resetModules();
  ({ serialService } = await import("./serial-service"));
  const sp = await import("serialport");
  mockPorts = (sp.SerialPort as unknown as { instances: MockPort[] }).instances;
  systems = [];
  datas = [];
  serialService.setCallbacks({
    onData: (payload) => {
      datas.push(payload);
    },
    onStats: () => {},
    // E5.8#28：载荷对象化——取 payload.message（原 string 直存）
    onSystem: (payload) => {
      systems.push(payload.message);
    },
  });
});

/** 打开端口的简写——ownerPluginId 可选（D8 资源归属） */
async function open(portName: string, ownerPluginId?: string): Promise<void> {
  await serialService.openPort({ portName, baudRate: 115200, ownerPluginId });
}

describe("serial-service 多口 Map 化（E5.8#26）", () => {
  it("端口共存——两个不同口可同时打开（D1）", async () => {
    await open("COM3");
    await open("COM4");

    const statuses = serialService.getStatus();
    expect(statuses).toHaveLength(2);
    expect(statuses.map((s) => s.portName).sort()).toEqual(["COM3", "COM4"]);
  });

  it("开口气不碰 DTR——hupcl:false（默认 true 会在打开口时拉 DTR，触发一键下载/复位电路）", async () => {
    await open("COM3");
    const sp = await import("serialport");
    const options = (sp.SerialPort as unknown as { options: Array<Record<string, unknown>> }).options;
    expect(options.at(-1)?.hupcl).toBe(false);
  });

  it("DTR/RTS 幂等——开完口补发 false 不发控制线请求（CDC 桥收到一次就复位一次板子）", async () => {
    await open("COM3");
    await serialService.setDtr(false, "COM3");
    await serialService.setRts(false, "COM3");

    const calls = (mockPorts.at(-1) as unknown as { setCalls: unknown[] }).setCalls;
    expect(calls).toHaveLength(0);
  });

  it("DTR/RTS 变化——两线一起下发，且不把另一条线顺手清掉", async () => {
    await open("COM3");
    await serialService.setRts(true, "COM3");
    await serialService.setDtr(true, "COM3");
    await serialService.setDtr(false, "COM3");

    const calls = (mockPorts.at(-1) as unknown as { setCalls: unknown[] }).setCalls;
    expect(calls).toEqual([
      { dtr: false, rts: true },
      { dtr: true, rts: true },
      { dtr: false, rts: true },
    ]);
  });

  it("同口二开拒绝——不顶替先开者（D8）", async () => {
    await open("COM3");
    await expect(open("COM3")).rejects.toThrow("已被打开");
    // 错误提示走 onSystem（用户可见）
    expect(systems.join()).toContain("已被打开");
    // 先开者数据不断
    expect(serialService.getStatus("COM3").isOpen).toBe(true);
  });

  it("缺省唯一口语义——0 口抛未打开 / ≥2 口抛歧义（D2）", async () => {
    await expect(serialService.closePort()).rejects.toThrow("串口未打开");

    await open("COM3");
    await open("COM4");
    await expect(serialService.closePort()).rejects.toThrow("多串口已打开");

    // 有参精确关
    await serialService.closePort("COM3");
    expect(serialService.getStatus()).toHaveLength(1);
    // 已关口再查——抛未打开（失败可见性）
    expect(() => serialService.getStatus("COM3")).toThrow("串口未打开");
  });

  it("getStatus 双形态——无参全口数组 / 有参单口快照（D5）", async () => {
    await open("COM3");

    const statuses = serialService.getStatus();
    expect(Array.isArray(statuses)).toBe(true);
    expect(statuses[0]).toMatchObject({ portName: "COM3", isOpen: true });

    const single = serialService.getStatus("COM3");
    expect(Array.isArray(single)).toBe(false);
    expect(single).toMatchObject({ portName: "COM3", isOpen: true });
  });

  it("卸载连坐——closePortsByOwner 只关 owner 的口，幂等（D8）", async () => {
    await open("COM3", "serial-monitor");
    await open("COM4", "other-plugin");
    await open("COM5"); // 无归属——永不连坐

    await serialService.closePortsByOwner("serial-monitor");

    expect(serialService.getStatus().map((s) => s.portName).sort()).toEqual([
      "COM4",
      "COM5",
    ]);
    expect(() => serialService.getStatus("COM3")).toThrow("串口未打开");

    // 幂等：重复调用（插件主动关 + 连坐）no-op
    await serialService.closePortsByOwner("serial-monitor");
    expect(serialService.getStatus()).toHaveLength(2);
  });

  it("getPortOwners 只含声明归属的口——壳开的口永不进连坐名单", async () => {
    await open("COM3", "a-plugin");
    await open("COM4"); // 无归属（壳/老调用）

    expect(serialService.getPortOwners()).toEqual(["a-plugin"]);
  });

  it("D1：读口原始字节透传——不解码、不拆行（0x80+ 原样）", async () => {
    await open("COM3");
    const port = mockPorts[mockPorts.length - 1];

    const chunk = Buffer.from([0xff, 0xfe, 0x41, 0x0a, 0x42]);
    port.emit("data", chunk);

    expect(datas).toHaveLength(1);
    expect(datas[0].portName).toBe("COM3");
    expect(datas[0].dir).toBe("rx");
    // 字节逐位一致——若壳仍按 UTF-8 解码，0xff/0xfe 会变成替换字符
    expect(Array.from(datas[0].data)).toEqual([0xff, 0xfe, 0x41, 0x0a, 0x42]);
    expect(typeof datas[0].at).toBe("number");

    // 下一块单独推——壳不累积、不按 \n 拆（拆行/拼行归插件）
    port.emit("data", Buffer.from([0x43]));
    expect(datas).toHaveLength(2);
    expect(Array.from(datas[1].data)).toEqual([0x43]);
  });

  it("D1：写口打 dir:\"tx\"——sendData/sendText 的字节原样进回调", async () => {
    await open("COM3");

    serialService.sendData([0xff, 0x41], "COM3");
    expect(datas[0]).toMatchObject({ portName: "COM3", dir: "tx" });
    expect(Array.from(datas[0].data)).toEqual([0xff, 0x41]);

    serialService.sendText("A", "UTF-8", "COM3");
    expect(datas[1]).toMatchObject({ portName: "COM3", dir: "tx" });
    expect(Array.from(datas[1].data)).toEqual([0x41]);
  });
});

describe("拔插后句柄回收（2026-11-25 实测根因修复）", () => {
  /** 最近一次 new 出来的实例（mock 的 instances 跨用例累积，取末位才是本用例的） */
  const lastPort = () => mockPorts[mockPorts.length - 1] as unknown as { isOpen: boolean; emit: (ev: string, ...a: unknown[]) => void };
  /** 模拟拔线：serialport 实例 isOpen 变 false（OS 句柄已失效），但 Map 里可能还有条目 */
  const unplug = () => {
    lastPort().isOpen = false;
  };

  it("拔线后 closePort 幂等摘账（⛔ Map 残留）——关完可重新打开", async () => {
    await open("COM3");
    unplug();
    await serialService.closePort("COM3"); // 旧实现此处直接 return，条目永不删
    expect(serialService.getStatus()).toHaveLength(0);
    await expect(open("COM3")).resolves.toBeUndefined();
  });

  it("僵尸条目（Map 有、句柄不活）⇒ openPort 摘账重开，⛔ 报「已被打开」", async () => {
    await open("COM3");
    unplug();
    await expect(open("COM3")).resolves.toBeUndefined();
    expect(serialService.getStatus("COM3").isOpen).toBe(true);
  });

  it("读口 error（拔线事件）⇒ 主动释放句柄，可重开", async () => {
    await open("COM3");
    lastPort().emit("error", new Error("拔线"));
    expect(serialService.getStatus()).toHaveLength(0);
    await expect(open("COM3")).resolves.toBeUndefined();
  });
});
