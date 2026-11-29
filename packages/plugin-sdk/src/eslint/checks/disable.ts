/**
 * 知情绕行注释解析器（E6#54d）——供 SDK 三个 check 脚本（css-hardcode / font-scale / spacing-grid）
 * 识别标准 eslint-disable 注释：命中豁免的违规行**整体静默**（对齐 eslint 原生 suppress 语义——
 * disable 声明后不亮灯，内容画布文件级一次声明即整体安静；disable 注释本身即市场偏离收集器的
 * 机器可读标记，check 不需 echo）。未豁免的违规 = 未处理偏离，正常上报。
 *
 * 与壳 no-hardcoded-hex 现有格式一致（非发明新语法，07 设计 §六·知情绕行）：
 *   - 行级：`// eslint-disable-next-line <id> -- 理由`（其下一行豁免）
 *           `// eslint-disable-line <id> -- 理由`（本行豁免，行内尾注释）
 *   - 文件级：`/* eslint-disable <id> -- 理由`（块注释收尾 + 理由）——内容画布视图级豁免，
 *             从该行到文件尾；`eslint-enable <id>` 可提前结束（缺省无 ids = 结束全部）
 *
 * eslint 本体不认这些伪规则 id（linkdesk/no-hardcoded-hex 等是 check 脚本 id，非 eslint rule），
 * 因此 SDK lint 跑 eslint 时关掉 reportUnusedDisableDirectives——脚本自己认这些注释。
 */
export const CHECK_IDS = {
  cssHardcode: "linkdesk/no-hardcoded-hex",
  fontScale: "linkdesk/no-hardcoded-font-size",
  spacingGrid: "linkdesk/no-nonstandard-spacing",
  cssNamespace: "linkdesk/no-reserved-class-name",
  /** E6#111b（1.32）：命令 id / 协议 id 必须带本仓 `<pluginId>.` 前缀，且不得占用宿主保留面 */
  commandOwnership: "linkdesk/no-unowned-command-id",
  /** E6#111d（1.34）：配置键必须带本仓 `<pluginId>.` 前缀（🟡 黄），且不得占用宿主保留键（🔴 红） */
  configOwnership: "linkdesk/no-unowned-config-key",
  /** E6#111f（1.36）：外观族 id（配方 / 配色 / 图标主题 / 共享图标）必须带本仓 `<pluginId>.` 前缀
   *  （🟡 黄——★回退条件 ＋ 轴上排序纪律，见 `appearance-ownership.ts` 文件头），
   *  且不得占用宿主兜底外观 id（🔴 红：配方 / 配色 / 图标主题三栏**按空间**比，有证照者除外）。
   *  ⚠️ 图标主题 id **不判前缀**（1.36 §二.2 ⑦：本轮不改名——改名 = 设置页可见文字变化）⇒ 这个 id 只覆盖判据②。 */
  appearanceOwnership: "linkdesk/no-unowned-appearance-id",
  /** E6#111h（1.38）：插件设的 context 旗子必须带本仓 `<pluginId>.` 前缀（🟡 黄），
   *  且不得占用**宿主专用**旗子（🔴 红：`contextKeysHostOnly`）。
   *  ⚠️ 宿主**公开约定面**（`contextKeysPublic`，今天 = `settings` 齿轮菜单的 4 个 `setting*`）
   *  **不判**（第三方设它合法：登记 ＋ 运行时报点）——见 `context-ownership.ts` 文件头。 */
  contextOwnership: "linkdesk/no-unowned-context-key",
  /** E6#123（L9 集中供给）：组件样式由壳池 vendor 统一供给——插件源码 import @linkdesk/ui 的 css 判红。
   *  ⚠️ 本 id 在 CHECK_IDS 里**仅作文档**：`checks/ui-css-import.ts` 刻意不接 disable 机制
   *  （「知情地把样式烤死」是语义错误不是合法偏离），eslint-disable 注释对它无效。 */
  uiCssImport: "linkdesk/no-ui-css-import",
  /** E6#137（2026-09-20）：window/document 全局 keydown/keyup 监听判红——正解 = 容器 onKeyDown +
   *  tabIndex（focus 分区）；确需全局抓键的正当形态（快捷键录制器）走 disable ＋ 理由（判据无白名单）。 */
  noGlobalKeyListener: "linkdesk/no-global-key-listener",
  /** 04「悬停提示系统」件 2（2026-09-27）：插件源码 JSX 里**小写 HTML 标签上的原生 `title=`** 判红
   *  （`checks/no-native-title.ts`）——悬停提示已由宿主 `HintTip`（`data-hint*` 属性式）统一，原生 title
   *  是第二把尺子（浏览器画、样式与键帽都不跟壳走）。确需原生 title 的形态（提示渲染器够不到的）走
   *  disable ＋ 理由（**理由必填**）。⚠️ 同名腿 id 壳侧门禁 `scripts/check-native-title.mjs` 也认同一批
   *  注释——两把尺子同一个口径（锚⑪）。 */
  noNativeTitle: "linkdesk/no-native-title",
  /** 文件树「打开文件夹入口」门禁件（2026-09-29）：**菜单槽位 id 写成了宿主 `MENU_SLOTS` 的成员名
   *  而不是它的值**判红（`checks/menu-slots.ts`）。真实事故：`MenuBar` / `FileContext` 这两个成员名
   *  被当成槽位值搬进插件（壳仓 commit `af2ef5712`），菜单项静默消失两个多月、无门禁报过。
   *  判据只有一条（**与宿主某个值仅大小写不同 ⇒ 红**，零假红）：`MenuId = string` 是开放字符串
   *  ⇒「未知 id」不判；宿主名单随包下发 `schemas/host-menu-slots.json`（壳生成器投影）。
   *  ⚠️ 合法偏离形态基本不存在（只差大小写的槽位 id 没有任何正当用途），豁免机制只是与其余腿同形。 */
  menuSlotCase: "linkdesk/no-menu-slot-case",
  /** T14（2026-11-25）：插件业务错误**走 `pluginError`**——裸 `throw new Error` 是提示（🟡 不拦 CI）；
   *  真正的编程错误仍可抛。判据见 `checks/error-envelope.ts`。 */
  errorEnvelope: "linkdesk/no-bare-error-throw",
  /** T14：插件**不得自造壳保留错误码**（🔴 进腿）——清单唯一来源 = `@linkdesk/contracts` 的
   *  `SHELL_ERROR_CODES`（SDK ⛔ 本地另存字面量表）。 */
  reservedShellErrorCode: "linkdesk/no-reserved-shell-error-code",
  /** T3-3（2026-11-30 归一化机械检查）：**导航渲染单一实现**——JSX className 含
   *  `nav-item`/`nav-label`/`nav-count` 的元素只允许出现在共享渲染件（路径含 /shared/）里
   *  （`checks/ui-reuse.ts`）。真实事故：快捷键页自造第二个导航 → 图标/中文显示名全丢（1.0.60 实机打回）。
   *  正解 = 复用共享渲染件（settings = src/views/shared/SettingsNavList.tsx 形态）；豁免 = disable ＋ 理由。 */
  navSingleImplementation: "linkdesk/no-duplicate-nav",
  /** T3-3（同上）：view 层裸 `<input`/`<select`/`<textarea` 判红——正解 = InlineInput / SelectBox（@linkdesk/ui）。
   *  豁免 = disable ＋ 理由（理由必填）。 */
  rawFormControl: "linkdesk/no-raw-form-control",
  /** T3-5（2026-11-30）：**宿主已解析文本必须随语言变更重取**——getCommands/pluginManager.list/
   *  resolvePluginDisplayText 等读取面，若同文件无语言订阅 ⇒ WARN（同类已复发两次：市场 8bd10d012、设置页快捷键页）。 */
  cachedResolvedText: "linkdesk/no-cached-resolved-text",
} as const;

interface RawComment {
  /** 注释内容（已剥 //、/* 和 *​/ 定界符），1-based 起始行 */
  text: string;
  startLine: number;
}

/** 单遍注释 tokenizer：产出全部 // 行注释与 /* 块注释（块注释可跨行）。 */
function tokenizeComments(source: string): RawComment[] {
  const out: RawComment[] = [];
  let i = 0;
  let line = 1;
  const n = source.length;
  while (i < n) {
    const ch = source[i];
    if (ch === "\n") {
      line++;
      i++;
      continue;
    }
    if (ch !== "/" || i + 1 >= n) {
      i++;
      continue;
    }
    const next = source[i + 1];
    if (next === "/") {
      // 行注释到行尾
      let j = i + 2;
      while (j < n && source[j] !== "\n") j++;
      out.push({ text: source.slice(i + 2, j), startLine: line });
      i = j;
      continue;
    }
    if (next === "*") {
      // 块注释到 *​/
      let j = i + 2;
      while (j < n && !(source[j] === "*" && source[j + 1] === "/")) {
        j++;
      }
      const end = j + 2 <= n ? j + 2 : j;
      out.push({ text: source.slice(i + 2, j), startLine: line });
      // 行计数**只此一处**（E6#137 修复：原实现 l 变量与 for 循环对块内换行**双重计数**，
      // 跨行块注释之后的所有 directive 行号整体偏大 ⇒ disable-next-line/line 全部错位失效——
      // settings 录制器豁免首次真实踩中）。闭合符 `*/` 本身无换行，计入区间无副作用。
      for (let k = i; k < end; k++) if (source[k] === "\n") line++;
      i = end;
      continue;
    }
    i++;
  }
  return out;
}

interface Directive {
  line: number; // 1-based
  kind: "next-line" | "line" | "disable" | "enable";
  ids: string[]; // 空数组 = 该注释未点名 id（bare disable → 全部；bare enable → 全部）
  reason?: string;
}

const REASON_SEP = /\s+--\s+/;

function parseComment(comment: RawComment): Directive | null {
  // 取首个非空行（块注释常以 " * " 前缀逐行；正文里先搜 eslint-disable 词）
  const m = comment.text.match(/\beslint-(disable-next-line|disable-line|disable|enable)\b/);
  if (!m) return null;
  const full = m[0];
  const kind: Directive["kind"] =
    full === "eslint-disable-next-line"
      ? "next-line"
      : full === "eslint-disable-line"
        ? "line"
        : full === "eslint-disable"
          ? "disable"
          : "enable";
  // ids = 关键字之后、可选 " -- reason" 之前的逗号/空白分隔 token
  const after = comment.text.slice(m.index! + full.length);
  const [idPart, reason] = after.split(REASON_SEP, 2);
  const ids = (idPart ?? "").split(/[\s,]+/).map((s) => s.trim()).filter(Boolean);
  return { line: comment.startLine, kind, ids, reason: reason?.trim() };
}

export interface DisableIndex {
  /** 1-based 行 → 该行豁免的 id 集合（行级 next-line/line + 文件级 disable 区间） */
  active: Map<number, Set<string>>;
}

/** 建豁免索引。wantedIds = 本 check 认的 id（如 ["linkdesk/no-hardcoded-hex"]）。 */
export function buildDisableIndex(source: string, wantedIds: string[]): DisableIndex {
  const active = new Map<number, Set<string>>();
  const wanted = new Set(wantedIds);
  const mark = (l: number, id: string): void => {
    let s = active.get(l);
    if (!s) {
      s = new Set();
      active.set(l, s);
    }
    s.add(id);
  };

  const comments = tokenizeComments(source);
  const directives = comments.map(parseComment).filter((d): d is Directive => d !== null);

  // 1) 文件级 disable…enable 区间（每 id 单独算）
  const opens = new Map<string, number>(); // id -> start line
  // bare disable（ids 空）视为作用于全部 wanted
  const resolve = (ids: string[]): string[] => (ids.length === 0 ? [...wanted] : ids.filter((x) => wanted.has(x)));
  const totalLines = source.split("\n").length;
  const applyRange = (id: string, from: number, toExclusive: number): void => {
    for (let l = from; l < toExclusive; l++) mark(l, id);
  };

  for (const d of directives) {
    if (d.kind === "disable") {
      for (const id of resolve(d.ids)) {
        if (!opens.has(id)) opens.set(id, d.line);
      }
    } else if (d.kind === "enable") {
      for (const id of resolve(d.ids)) {
        const from = opens.get(id);
        if (from !== undefined) {
          applyRange(id, from, d.line); // 到 enable 所在行为止（不含）
          opens.delete(id);
        }
      }
    }
  }
  for (const [id, from] of opens) applyRange(id, from, totalLines + 1);

  // 2) 行级 next-line / line
  for (const d of directives) {
    if (d.kind === "next-line") {
      for (const id of resolve(d.ids)) mark(d.line + 1, id);
    } else if (d.kind === "line") {
      for (const id of resolve(d.ids)) mark(d.line, id);
    }
  }

  return { active };
}

/** 某文件某行（1-based）是否对该 check 知情豁免 */
export function isDisabled(index: DisableIndex, line: number, id: string): boolean {
  const s = index.active.get(line);
  return !!s && s.has(id);
}
