/**
 * `runPluginLint()`——`npm run lint` 门禁编排（E6#54d）：eslint 规则腿 + **十六条** check 扫描腿双轨。
 * ⚠️ 条数 = 下面 `legs` 数组的长度（今天 13）——本行历史上漂过（曾写「七条」而实为 11），
 *    加腿时**同笔订正**这句话；`index.ts` 头部同一句同步。
 *
 * E6#109h-b①：`check-css-namespace` 腿升级为**双判据**——「裸定义类名/关键帧必须以本仓 `<pluginId>-`
 * 开头」（`checks/plugin-prefix.ts`，拍板 Q1=(A)，**不需要任何清单**）⊕「不得裸定义宿主保留名」
 * （`checks/reserved-classes.ts`，随包清单）。两者**同一个 checkId / 同一条腿**，报点按 `文件:行`
 * 去重（前缀优先）——详见该腿的组装处注释。
 *
 * 🔴 E6#109n-b（1.24）再加第三条：**token（自定义属性）作用域**（`checks/token-scope.ts`）——
 * 文档级只有宿主契约块能写、其余定义必须挂在自有命名空间的类之下、任何方不得定义 `ldk-*`
 * 自定义属性。红进腿报点（CI 严格腿判红），🟡 黄（V6）只打印不拦。规则正文见 31 号档 §一。
 *
 * 🔴 E6#109o-b（1.26）再加第四条：**选择器形态**（`checks/selector-form.ts`）——
 * S2 禁无锚选择器（元素/通配/属性/伪类/伪元素/**id** 一视同仁；顶层或限定一律禁）·
 * S3 跨方命中（选择器里出现 `ldk-*` 提及）必须自带自有 `.<pluginId>-*` 锚。两条全红、进腿报点。
 * 规则正文见 32 号档 §一（R0–R3）；1.25 实测插件侧存量 **0**（18 仓 ＋ 夹具）⇒ 纯预防、零重发成本。
 *
 * 对标壳 check 同款双轨（07 §六·载体双轨）：eslint（`preset.ts` 的 `rules` 块 12 项注册规则，全 WARN）
 * 管 ts/tsx；**十六条移植脚本腿**管整工程（eslint 到不了 .css，ts/tsx 的 rgb()/hsl() 也归
 * css-hardcode 补）——逐腿 id 见下方 `legs` 数组，此处不复列（历史上抄漏过一次）。
 * jscpd = 项目级可选（文档引导，不进编排）。
 *
 * 门禁哲学（07 §六·三档）：违规全 WARN **永不 fail build**——本编排按违规数统计并打印
 * 「未处理偏离」行；退出码只反映真 error（语法致命错 / 作者自配 error 规则），WARN 不拦。
 * 知情绕行 = 标准 eslint-disable 注释（disable.ts 语义：命中豁免行整体静默不亮灯）。
 */
import { ESLint } from "eslint";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { linkdeskPluginLintConfig, type PluginLintOptions } from "./preset.js";
import { runCssHardcodeCheck } from "./checks/css-hardcode.js";
import { runFontScaleCheck } from "./checks/font-scale.js";
import { runSpacingGridCheck } from "./checks/spacing-grid.js";
import { runReservedClassCheck } from "./checks/reserved-classes.js";
import { runPluginPrefixCheck } from "./checks/plugin-prefix.js";
import { runTokenScopeCheck } from "./checks/token-scope.js";
import { runSelectorFormCheck } from "./checks/selector-form.js";
import { runKeyframeRefCheck } from "./checks/keyframe-refs.js";
import { runDanglingNameCheck } from "./checks/dangling-names.js";
import { runDanglingOwnClassCheck } from "./checks/dangling-own-classes.js";
import { runGlobalKeyListenerCheck } from "./checks/no-global-key-listener.js";
import { runErrorEnvelopeCheck } from "./checks/error-envelope.js";
import { runNativeTitleCheck } from "./checks/no-native-title.js";
import { runMenuSlotCheck } from "./checks/menu-slots.js";
import { runNoDuplicateNavCheck, runRawFormControlCheck } from "./checks/ui-reuse.js"; // T3-3：归一化组件复用（2026-11-30）
import { runCachedResolvedTextCheck } from "./checks/cached-resolved-text.js"; // T3-5：已解析文本随语言变更重取（2026-11-30）
import { runRetiredNameHint, type RetiredNameHint } from "./checks/retired-names.js";
import { runCommandOwnershipCheck } from "./checks/command-ownership.js";
import { runConfigOwnershipCheck } from "./checks/config-ownership.js";
import { runAppearanceOwnershipCheck } from "./checks/appearance-ownership.js";
import { runContextOwnershipCheck } from "./checks/context-ownership.js";
import { runUiCssImportCheck } from "./checks/ui-css-import.js";
import { runMinAppVersionFloorCheck } from "./checks/ui-min-app-version.js";
import { type CheckViolation } from "./checks/scan.js";

/**
 * 壳保留错误码——唯一来源 = `@linkdesk/contracts` 的 `SHELL_ERROR_CODES`。
 * TODO(T14 · 2026-11-25)：contracts 当前是 types-only，尚无运行时导出 ⇒ 判据空转（报告如实标注）。
 * B 落地运行时常量后本函数自动接上；⛔ 在 SDK 另存一份字面量表（第二份名单）。
 * 若 contracts 以 ESM-only 发布而 `require` 读不到，改为带 sidecar JSON 的同步读取（不改成异步——
 * `runPluginLint` 是同步 API）。
 */
function loadShellErrorCodes(): { codes: readonly string[]; source: string } {
  try {
    const require = createRequire(import.meta.url);
    const mod = require("@linkdesk/contracts") as { SHELL_ERROR_CODES?: unknown };
    if (Array.isArray(mod?.SHELL_ERROR_CODES) && mod.SHELL_ERROR_CODES.every((x) => typeof x === "string")) {
      return { codes: mod.SHELL_ERROR_CODES as string[], source: "@linkdesk/contracts" };
    }
  } catch {
    // types-only / 无运行时入口——空默认
  }
  return { codes: [], source: "absent" };
}

/** 示例用的门禁 id（打印知情绕行格式）；伪 id 与 check 脚本 CHECK_IDS 同源 */
const LEG_HINT_ID = "linkdesk/no-hardcoded-hex";

export interface LintLeg {
  id: string; // 门禁 id（含伪 id 命名空间，disable 注释用同名）
  label: string; // 打印标题
  violations: CheckViolation[];
}

export interface EslintRow {
  file: string; // 相对工程根（正斜杠）
  line: number;
  column: number;
  ruleId: string | null;
  message: string;
  severity: 1 | 2;
}

export interface PluginLintReport {
  files: number; // eslint 实际 lint 文件数
  eslintRows: EslintRow[]; // eslint 腿逐条偏离（含真 error——退出码依据）
  legs: LintLeg[]; // **十六条** check 扫描腿（条数 = `runPluginLint` 里 `legs` 数组长度；id 见各自 CHECK_IDS，此处不复列——历史上抄漏过）
  totalCheckViolations: number;
  tsconfigUsed: string | null; // 实际喂 import-x resolver 的 tsconfig（无则 null）
  /** 本仓 pluginId（命名空间腿的前缀来源；取不到 ⇒ null 且该腿 fail-closed 报红） */
  pluginId: string | null;
  /** pluginId 走了「目录名兜底」时的提示行——**必须打印**（详案 15 §一：让作者知道门禁用的是目录名） */
  pluginIdNote: string | null;
  /** 🟡 token 作用域的黄灯建议（V6：文档级但名字带自有前缀）——**只打印、不拦**（E6#109n-b） */
  tokenAdvisories: CheckViolation[];
  /** token 作用域判据的计数（红 = 进了腿报点；黄 = advisories） */
  tokenCounts: { red: number; yellow: number };
  /** T14：错误信封腿——裸 throw 只提示不拦；保留码红点；清单缺席时判据空转必须可见 */
  errorEnvelopeAdvisories: CheckViolation[];
  errorEnvelopeCounts: {
    bareThrows: number;
    reservedCodes: number;
    reservedCodesAvailable: boolean;
    reservedCodesSource: string;
  };
  /** 选择器形态判据的计数（E6#109o-b）：S2 禁无锚 / S3 跨方命中不带自有锚——**都进腿报点** */
  selectorFormCounts: { anchorless: number; crossParty: number };
  /** 🔴 E6#112（2026-09-18）：关键帧引用腿读数（refs = 引用点总数；dangling = 悬空；allowed = 允许集大小） */
  keyframeRefCounts: { refs: number; dangling: number; allowed: number };
  /** 🔴 E6#119（2026-09-19）：悬空名腿读数（格 1 口径的作者侧移植——三份同口径，`锚⑩` 钉住） */
  danglingNameCounts: {
    ldkRefs: number;
    kfRefs: number;
    dangling: number;
    skippedInterp: number;
    skippedDynamic: number;
    notJudged: number;
    /** `ldk-*` 名只被包内自己满足（归前缀腿判红，本腿不判悬空） */
    borrowedLdk: string[];
    hostClassCount: number;
    hostKeyframeCount: number;
  };
  /** 🔴 E6#136（2026-09-20）：自有类名引用悬空腿读数（refs = 自有前缀引用站点；defs = 本仓 CSS 提及集；
   *  orphanSegments = 含孤儿闭合符被剔除的选择器段——根因案信号） */
  danglingOwnClassCounts: {
    refs: number;
    defs: number;
    dangling: number;
    orphanSegments: number;
    skippedInterp: number;
    skippedDynamic: number;
  };
  /** 🔴 E6#137（2026-09-20）：全局键盘监听腿读数（sites = 看见的站点含豁免；red = 判红） */
  globalKeyCounts: { sites: number; red: number };
  /** 04「悬停提示系统」件 2（2026-09-27）：原生 title= 腿读数（sites = 看见的小写标签站点含豁免；red = 判红） */
  nativeTitleCounts: { sites: number; red: number };
  /** 文件树「打开文件夹入口」门禁件（2026-09-29）：菜单槽位大小写腿读数
   *  （hostSlots = 随包名单规模；sites = 看过的槽位字面量站点含豁免；red = 判红） */
  menuSlotCounts: { hostSlots: number; sites: number; red: number };
  /** 🟡 E6#119：退役名提示（只提示、⛔ 永不拒绝——不进任何腿报点） */
  retiredHints: RetiredNameHint[];
  /** 退役登记账的加载实况（found=false ⇒ 提示空转——报告里必须能看出来，不许静默） */
  retiredLedger: { file: string; found: boolean; retiredCount: number } | null;
  /** 🟡 E6#111b（1.32）命令/协议 id 归属判据的计数：三面的站点数 ＋ 不合规站点数（**全黄**，1.49 才收紧） */
  commandOwnershipCounts: { declared: number; runtime: number; protocol: number; bad: number };
  /** 🟡 E6#111d（1.34）配置键归属判据的**黄灯建议**（判据②：新键不带本仓前缀）——**只打印、不拦** */
  configAdvisories: CheckViolation[];
  /** 配置键归属判据的计数（`runtime` = 源码里注册调用的身份名数；`bad` = 红站点数；`advisory` = 黄建议数） */
  configOwnershipCounts: { declared: number; defaults: number; runtime: number; bad: number; advisory: number };
  /** 宿主保留键账的加载实况（configKeys / pseudoPluginIds 两栏——账没读到 ⇒ 判据① 空转，必须能看出来） */
  hostConfigLedger: { file: string; found: boolean; configKeys: number; pseudoPluginIds: number } | null;
  /** 宿主保留面账的加载实况（账没读到 ⇒ 判据②空转——报告里必须能看出来，不许静默） */
  hostReservedLedger: { file: string; found: boolean; commandPrefixes: number; protocolIds: number } | null;
  /** 🟡 E6#111f（1.36）外观族 id 归属判据的**黄灯建议**（判据①：新外观 id 不带本仓前缀 ＋ 同插件跨配方重复配色）——**只打印、不拦** */
  appearanceAdvisories: CheckViolation[];
  /** 外观族 id 归属判据的计数（四面名数 ＋ 红站点数 ＋ 黄建议数） */
  appearanceOwnershipCounts: {
    declaredRecipe: number;
    declaredIconTheme: number;
    declaredSharedIcon: number;
    themeFileRecipe: number;
    themeFileColorway: number;
    bad: number;
    advisory: number;
  };
  /** 宿主兜底外观 id 四栏 ＋ 证照账的加载实况（账没读到 ⇒ 判据② 空转，必须能看出来） */
  hostAppearanceLedger: {
    file: string;
    found: boolean;
    appearanceRecipeIds: number;
    appearanceColorwayIds: number;
    appearanceIconThemeIds: number;
    appearanceSentinels: number;
    appearanceIdGrants: number;
  } | null;
  /** 🟡 E6#111h（1.38）上下文旗子归属判据的**黄灯建议**（判据③：新旗子不带本仓前缀）——**只打印、不拦** */
  contextAdvisories: CheckViolation[];
  /** 上下文旗子归属判据的计数（`keys` = 扫到的旗子名数；`bad` = 红站点数；`advisory` = 黄建议数；
   *  `publicFace` = 设**宿主公开约定面**的写点数——**登记用，不拦**） */
  contextOwnershipCounts: { keys: number; bad: number; advisory: number; publicFace: number };
  /** 宿主旗子账两段的加载实况（账没读到 ⇒ 判据① 空转，必须能看出来） */
  hostContextLedger: {
    file: string;
    found: boolean;
    contextKeysHostOnly: number;
    contextKeysPublic: number;
  } | null;
}

export async function runPluginLint(root: string, options: PluginLintOptions = {}): Promise<PluginLintReport> {
  const absRoot = resolve(root);
  const defaultTsconfig = resolve(absRoot, "tsconfig.json");
  const tsconfig = options.tsconfig
    ? resolve(absRoot, options.tsconfig)
    : existsSync(defaultTsconfig)
      ? defaultTsconfig
      : null;

  const preset = linkdeskPluginLintConfig({
    files: options.files,
    ignore: options.ignore,
    tsconfig: tsconfig ?? undefined, // 无 tsconfig → 剥 settings（import-x 直解 node_modules）
  });
  if (!tsconfig) {
    // 剥掉 import-x/typescript resolver——工程没有 tsconfig 时它无事可做
    for (const block of preset) {
      if (block.settings) delete block.settings;
    }
  }

  const eslint = new ESLint({
    cwd: absRoot,
    overrideConfigFile: true, // 只用 SDK 预设——零配置确定性强，不吞作者自配 eslint.config.js
    overrideConfig: preset,
  });
  const results = await eslint.lintFiles(["**/*.{ts,tsx,js,jsx}"]);

  const eslintRows: EslintRow[] = [];
  for (const res of results) {
    for (const m of res.messages) {
      eslintRows.push({
        file: res.filePath.slice(absRoot.length + 1).split("\\").join("/"),
        line: m.line ?? 0,
        column: m.column ?? 0,
        ruleId: m.ruleId,
        message: m.message,
        severity: m.fatal || m.severity === 2 ? 2 : 1,
      });
    }
  }

  const css = runCssHardcodeCheck(absRoot);
  const font = runFontScaleCheck(absRoot);
  const spacing = runSpacingGridCheck(absRoot);
  /**
   * 🔴 E6#123：第九条 check 腿 —— **`@linkdesk/ui` 样式 import 判红**（`checks/ui-css-import.ts`）。
   *   L9 起组件代码与样式都由壳池 vendor 单实例供给——插件源码 import `@linkdesk/ui/index.css`
   *   会把组件样式重新烤进插件 bundle（「壳改样式全生态跟随」破产一半）。存量 = 0
   *   （#123 侦察：四只消费仓＋仓内插件全部零 css import，样式一直是随 JS 图走的）⇒ 纯预防。
   *   ⚠️ 本腿**没有 disable 豁免出口**（check 内不接 buildDisableIndex）——「知情地把样式烤死」
   *      是语义错误不是合法偏离。⚠️ 与 css-namespace 腿刻意不合并：判据物是 import specifier
   *      不是样式文本，独立统计/独立收紧。
   */
  const uiCssImport = runUiCssImportCheck(absRoot);
  /**
   * 🔴 E6#129（2026-09-19）：第十条 check 腿 —— **`@linkdesk/ui` 消费 ⇒ `minAppVersion` 声明门禁**
   *   （`checks/ui-min-app-version.ts`）。L9 起组件由壳池 vendor 单实例供给——插件运行时用的是**壳那一版**，
   *   旧壳上没有的导出名 = ESM 链接期解析失败 ⇒ **整个插件崩掉**。
   *   🔴「插件最低壳版本门禁」（2026-10-06）起**地板从账本算**（`schemas/ui-surface.json`，
   *   地板 = max(基线, 静态具名导入的导出名 since)）——**不再是手写常量 0.2.13**：旧常量只说得清
   *   「vendor 机制从哪版起」，导入新组件却只声明 0.2.13 的插件照样绿（本格事故形态）。
   *   存量 = 0（四只消费仓 #128 已声明，其余官方仓不消费 ui）⇒ 纯预防。
   *   ⚠️ 同 `check-ui-css-import`：**没有 disable 豁免出口**——「知情地把旧壳用户放到无供给的 ui 上」
   *      是语义错误不是合法偏离。⚠️ 刻意独立成腿不并入 ui-css-import：判据物是**声明面**
   *      （plugin.json 的 minAppVersion），那边是 import specifier，独立统计/独立收紧。
   */
  const uiMinAppVersion = runMinAppVersionFloorCheck(absRoot);
  /**
   * 命名空间腿 = **前缀判据 ⊕ 宿主保留名判据**（E6#109h-b①，详案 15 §二选项 (A)：并入现腿、同一个
   * `CHECK_IDS.cssNamespace`、同一条 `check-css-namespace` 腿，不是两条腿）。
   *
   * 🔴 为什么要**去重**而不是简单相加：前缀判据（「裸定义必须以 `<pluginId>-` 开头」）在「裸定义」
   *    这一轴上**完全覆盖**保留名判据（插件不可能再裸定义 `.badge`——它必须以 `<pluginId>-` 开头），
   *    两条都报就成了一处命中报两次。**前缀优先**：保留名判据只补它独有的一格——**拿不到前缀**时
   *    （`plugin.json` 缺失/损坏 ⇒ 前缀判据 fail-closed）仍能逐点报出「你占了一个宿主名字」。
   *    保留名清单本身不删：前缀腿的报点里会带上「且这是宿主保留名」这句措辞（详见两个 check 的头注）。
   */
  const prefix = runPluginPrefixCheck(absRoot);
  const reserved = runReservedClassCheck(absRoot);
  /**
   * 🔴 E6#112（2026-09-18）：命名空间腿第五条判据 —— **插件域关键帧引用悬空**（`checks/keyframe-refs.ts`）。
   *   域与壳侧判据⑧ **互补**：那边是宿主域 ＋ 共享组件域，本处是**插件域**（官方各仓今天 3 处引用、
   *   全部自解析 ⇒ 纯预防性）。允许集 = 本仓被扫描 CSS 的 `@keyframes` ∪ 宿主保留账那 8 条。
   *   ⚠️ 去重口径：与前面几条腿**同一处 `文件:行` 不重复报**（以先出的为准）——本判据报在属性名行，
   *     前缀腿报在 `@keyframes` 定义行，两处本就不同；fail-closed 那条与前缀腿的 `plugin.json:1`
   *     会重叠（同一件事不说两遍）。
   */
  const keyframeRefs = runKeyframeRefCheck(absRoot);
  /**
   * 🔴 E6#119（2026-09-19）：命名空间腿第六条判据 —— **插件域悬空名**（`checks/dangling-names.ts`）。
   *   格 1 尺子（壳 `scripts/plugin-dangling-name-audit.mjs`）的作者侧移植——作者在自己仓里就能跑出
   *   红黄，不必问维护者。三份同口径（壳尺子 ／ 壳运行时腿 ／ 本腿），`锚⑩` 锚词钉住。
   *   允许集 = 本仓 CSS 定义集 ∪ 随包 `schemas/host-css-names.json`（宿主定义集，同一生成器下发）；
   *   🔴 宿主定义集读不到 ⇒ fail-closed「未核验」报红（假绿比假红更坏）。
   *   ⚠️ 去重口径：与前几条判据**同一处 `文件:行` 不重复报**（以先出的为准）——关键帧通道的悬空
   *     两腿都会判（允许集不同：那条只含保留账 8 条，本条含宿主全部关键帧），同点让先出的说。
   */
  const danglingNames = runDanglingNameCheck(absRoot);
  /**
   * 🔴 E6#136（2026-09-20）：命名空间腿第七条判据 —— **插件域自有类名引用悬空**（`checks/dangling-own-classes.ts`）。
   *   第三方作者实测踩出的口径缝隙：CSS 块注释里列 token 族时用了「族名＋/」分隔 ⇒ 闭合符提前收口注释
   *   ⇒ 残渣黏住下一条规则把它整条吞掉 ⇒ TSX 引用的类名**静默丢样式**——恰好落在 dangling-names
   *   「非 ldk- 未定义名不计悬空（假红比漏报更坏）」有意宽松掉的那一格。本腿只补这一格（窄口子）：
   *   只判**本插件前缀**的 className 字面量引用、定义集 = 本仓 CSS 规则选择器提及集（scoped 合法）、
   *   动态拼接跳过并计数、含孤儿闭合符的选择器段整段剔除（与运行时「规则被吞」如实对齐——根因案就此能红）。
   *   ⚠️ 去重口径：与前几条判据**同一处 `文件:行` 不重复报**（以先出的为准）；fail-closed 那条
   *     （`plugin.json:1`，身份读不到 ⇒ 无法判定）与前缀腿重叠时让先出的说。
   */
  const danglingOwnClasses = runDanglingOwnClassCheck(absRoot);
  /**
   * 🔴 E6#137（2026-09-20）：第九条 check 腿 —— **window/document 全局键盘监听判红**（`checks/no-global-key-listener.ts`）。
   *   作者面 05-ui-conventions §4.2 早已定案 focus 分区正解、全局 keydown 点名为反模式，但一直无机械腿
   *   = 空转判据。第三方作者实测即写 window keydown，官方仓自己也命中 3 处（serial-monitor 两处、
   *   settings 录制器一处——后者裁决走 disable 豁免，判据无白名单）。报文教正解（容器 onKeyDown +
   *   tabIndex），⛔ 不做壳层键盘分发（架构改动，05 号已定案 DOM focus 分区）。
   *   ⚠️ 独立统计/独立收紧（同命令腿/配置腿的「刻意不合并」口径）：本腿红站点独立记账。
   */
  const globalKeys = runGlobalKeyListenerCheck(absRoot);
  /**
   * 04「悬停提示系统」件 2（2026-09-27）：第十一条 check 腿 —— **JSX 原生 `title=` 判红**
   *   （`checks/no-native-title.ts`）。悬停提示已由宿主 `HintTip`（`data-hint*` 属性式）统一，
   *   原生 title 是第二把尺子（浏览器画、深浅主题/字号缩放/键帽都不跟壳走）⇒ 作者侧也判红。
   *   判据窄口子：**只判小写 HTML 标签上的 title=**（大写组件上的 title 是组件自己的 prop——
   *   `<SidebarSection title="">` 的标题文本就在这一格；一刀切会满屏假红，假红让真红失效）。
   *   ⚠️ 与壳侧门禁 `scripts/check-native-title.mjs` 同口径（同一个腿 id ＋ 锚⑪ 3 句锚词互钉）；
   *      壳侧那 43 处存量走白名单账（只判新增），本腿不带账（作者的正确动作是改代码或写豁免注释）。
   *   ⚠️ 独立统计/独立收紧（同其余腿的「刻意不合并」口径）。
   */
  const nativeTitle = runNativeTitleCheck(absRoot);
  /**
   * 文件树「打开文件夹入口」门禁件（2026-09-29）：第十三条 check 腿 —— **菜单槽位 id 写成宿主
   *   `MENU_SLOTS` 成员名判红**（`checks/menu-slots.ts`）。真实事故：`MenuBar` / `FileContext`
   *   两个**成员名**被当成槽位值搬进插件，菜单项静默消失两个多月、无门禁报过——因为
   *   `MenuId = string` 是开放字符串（「未知 id」无法判红），而写错的键在声明式与命令式两条
   *   注册路径上都只是静默无输出。判据只收窄到**唯一既零假红、又无任何合法用途**的一条：
   *   **与宿主某个值仅大小写不同 ⇒ 红**（宿主值一律小驼峰 `fileContext`，成员名是大驼峰）。
   *   宿主名单随包下发（壳 `scripts/gen-host-menu-slots.mjs` 投影 `schemas/host-menu-slots.json`），
   *   读不到 ⇒ fail-closed「未核验」（⛔ 不许当 0 处通过）。
   *   ⚠️ 独立统计/独立收紧（同其余腿的「刻意不合并」口径）。
   */
  const menuSlots = runMenuSlotCheck(absRoot);
  /**
   * 🟡 E6#119：**退役名提示**（`checks/retired-names.ts`）——`retired[]` **不是黑名单**：退役 ≠ 删除，
   *   本腿的报点**永不进 violations**（CI 严格腿看不见它），只以 ℹ 行打印「哪天退的休、替身是谁」。
   *   升级成拒绝 = 自选 2.0 的活，不在本批（⛔ 把提示升级成拒绝是本格禁区）。
   */
  const retiredNames = runRetiredNameHint(absRoot);
  /**
   * 🔴 E6#109n-b（1.24）：命名空间腿再加一条判据 —— **token（自定义属性）作用域**。
   *   · 红（V1/V2/V5）进本腿报点 ⇒ CI 严格腿判红；
   *   · 🟡 黄（V6：文档级但名字带自有前缀）进 `tokenAdvisories`**只打印、不拦**（22 号档 §10.3）。
   *   ⚠️ 去重口径：（`文件:行`）已被前一条判据占用时**不重复报**——同一处 CSS 同时命中
   *     「裸类名不带前缀」与「token 作用域」的概率低，但 fail-closed 那条（`plugin.json:1`）
   *     必然重叠（前缀腿已报同一件事）⇒ 以先出的为准。
   */
  const tokenScope = runTokenScopeCheck(absRoot);
  /**
   * 🔴 E6#109o-b（1.26）：命名空间腿再加一条 —— **选择器形态**（S2 禁无锚 / S3 跨方命中）。
   *   两条**都进本腿报点**（CI 严格腿判红）：无锚选择器命中「该文档里所有那一类元素」，与谁渲染无关。
   *   ⚠️ 去重口径：与前面几条腿**同一处 `文件:行` 不重复报**（以先出的为准）。特别注意 F3 形态
   *     `.ldk-side-panel :focus-visible`——**前缀腿也会报同一行**（`subjectOf()` 把它算成
   *     `ldk-side-panel` 的一次定义，那是轴 ① 的既有偏差、本轮不许改）⇒ 这里让前缀腿的话先说。
   */
  const selectorForm = runSelectorFormCheck(absRoot);
  /**
   * 🔴 E6#111b（1.32）：第五条 check 腿 —— **命令 id / 协议 id 归属**（`checks/command-ownership.ts`）。
   *   三面同判 ①②：声明面（`contributes.commands[].id`）／运行时面（`registerCommand("<字面量>")`）／
   *   协议面（`registerProtocol({ id: "<字面量>" })`）。
   *   ⚠️ 注释订正（1.49）：原写「本格只判黄 …… 1.49 才收紧为红」，但实现里裁决**一律进 `violations`**
   *      ⇒ 在插件仓 CI 一直是红（只有 `bin lint` 的本地退出码不看它）。1.49 保持现状 ＋ 订正注释。
   *   ⚠️ **刻意不与另几条腿去重**（与 css-namespace 内部的去重口径相反）：本腿独立统计/独立收紧，
   *      把它的报点并进 css-namespace 腿或被那条腿吃掉，收紧时就分不清「谁在报」。fail-closed 那条与
   *      前缀腿在 `plugin.json:1` 上会各报一次——**那是两件不同的事**（一个说身份读不到，一个说前缀拿不到）。
   */
  const commandOwnership = runCommandOwnershipCheck(absRoot);
  /**
   * 🔴 T3-3（2026-11-30 归一化机械检查，用户拍板「归一化必须上机械检查」）：双判据腿（`checks/ui-reuse.ts`）——
   *   ① **导航渲染单一实现**（className 含 nav-item/label/count 只许 /shared/ 共享渲染件——
   *      settings 1.0.60 双导航事故的机械牙：自造第二个导航 ⇒ 图标/中文显示名全丢）；
   *   ② view 层裸 input/select/textarea 判红（正解 InlineInput/SelectBox）。
   *   豁免 = disable ＋ 理由（两 id 各自）；⚠️ 刻意不去重（独立统计/独立收紧——与 command-ownership 同口径）。
   */
  const duplicateNav = runNoDuplicateNavCheck(absRoot);
  const rawFormControl = runRawFormControlCheck(absRoot);
  /**
   * 🟡 T3-5（2026-11-30）：**已解析文本随语言变更重取**（`checks/cached-resolved-text.ts`）——
   *   读取 getCommands/pluginManager.list 等宿主已解析文本、同文件却无语言订阅 ⇒ WARN。
   *   人类口径：静态判不了「缓存了没重取」，本腿只当「同类第三次复发」的报警器（⛔ 不拦 CI）。
   */
  const cachedResolvedText = runCachedResolvedTextCheck(absRoot);
  /**
   * 🔴 E6#111d（1.34）：第六条 check 腿 —— **配置键归属**（`checks/config-ownership.ts`）。
   *   三面：声明面（`contributes.configuration.properties` 的键）／弱默认值面（`contributes.configurationDefaults`
   *   的键）／运行时面（源码里 `registerConfiguration*` 第一个实参 = 身份字面量）。
   *   🔴 **1.49 收紧**：判据②（新键不带本仓前缀）**升红**，与判据① 一并进腿报点 ⇒ 插件仓 CI 拦。
   *      收紧前提已满足：官方各仓清账完成（需改处 0）⇒ 不再有存量反例造成红窗。
   *   ⚠️ 与另几条腿**刻意不合并**（同命令腿的理由）：本腿的红站点独立收紧/独立统计。
   */
  const configOwnership = runConfigOwnershipCheck(absRoot);
  /**
   * 🔴 E6#111f（1.36）：第七条 check 腿 —— **外观族 id 归属**（`checks/appearance-ownership.ts`）。
   *   两面：声明面（`contributes.themes[].id` / `contributes.iconThemes[].id` / `contributes.icons` 的键）／
   *   主题文件面（`themes/*.json` 的顶层 `id` ＋ `colorways[].id`——🔴 配色 id **只在这一面出现**）。
   *   🔴 **1.49 收紧**：判据①（新外观 id 不带本仓前缀）**升红**（出处 = 1.36 任务书 §二.2 的 ★回退条件
   *      的反面 ＋ 轴上排序纪律「1.49 才收紧为红」——存量 25 条已由 1.47 清完 ＋ 迁移 v12 兜住用户已选值）；
   *      **`iconTheme` 空间一并收进判据①**（旧「图标主题不改名」例外已随 [00 §〇c.1] 撤销）。
   *      判据③（同插件跨配方重复配色）**仍是黄＋登记**（独立判据，不在本格射程）。
   *   ⚠️ 与另几条腿**刻意不合并**（同命令腿/配置腿的理由）：本腿的红站点独立收紧/独立统计；
   *      且它的输入是**外观四栏**，与命令腿读的前缀栏、配置腿读的 configKeys 栏各不相干。
   */
  const appearanceOwnership = runAppearanceOwnershipCheck(absRoot);
  /**
   * 🔴 E6#111h（1.38）：第八条 check 腿 —— **上下文旗子归属**（`checks/context-ownership.ts`）。
   *   一面：运行时面（源码里 `contextKey.set("<字面量>", …)` / `ContextKeyService.setValue("<字面量>", …)`）。
   *   🔴 **1.49 收紧**：判据③（新旗子不带本仓 `<pluginId>.` 前缀）**升红**（出处 = 轴上排序纪律
   *      「1.49 才收紧为红」——官方各仓的 23 个裸旗子已由 1.42/1.44/1.47 清完）。
   *   🟠 **宿主公开约定面**（`contextKeysPublic`，今天 = `settings` 齿轮菜单的 4 个 `setting*`）**不判**：
   *      第三方设它合法（`MenuId` 是开放字符串 ⇒ 谁都能进 `settingItemGear` 槽）⇒ 只登记在
   *      `publicFace` 里让"谁在设约定面"可见，**不进任何退出码**。🔴 这是**已裁决的豁免**（1.46 丙路线），
   *      **不是**「还没收紧的黄」——⛔ 别顺手把它收成红（会让官方 `settings` 当场假红）。
   *   ⚠️ 与另几条腿**刻意不合并**（同命令腿/配置腿的理由）：本腿的红站点将来要独立收紧/独立统计；
   *      且它的输入是**旗子两段**，与命令腿读的前缀栏、配置腿读的 configKeys 栏各不相干。
   */
  const contextOwnership = runContextOwnershipCheck(absRoot);
  const shellErrorCodes = loadShellErrorCodes();
  const errorEnvelope = runErrorEnvelopeCheck(absRoot, {
    reservedCodes: shellErrorCodes.codes,
    reservedCodesSource: shellErrorCodes.source,
  });
  const prefixKeys = new Set(prefix.violations.map((v) => `${v.file}:${v.line}`));
  const tokenKeys = new Set(tokenScope.violations.map((v) => `${v.file}:${v.line}`));
  const formKeys = new Set(selectorForm.violations.map((v) => `${v.file}:${v.line}`));
  const reservedKeys = new Set(reserved.map((v) => `${v.file}:${v.line}`));
  const kfKeys = new Set(keyframeRefs.violations.map((v) => `${v.file}:${v.line}`));
  const danglingNameKeys = new Set(danglingNames.violations.map((v) => `${v.file}:${v.line}`));
  const namespace: CheckViolation[] = [
    ...prefix.violations, // 前缀腿（含 fail-closed）
    ...selectorForm.violations.filter((v) => !prefixKeys.has(`${v.file}:${v.line}`)), // 形态腿（同点不重复报）
    ...tokenScope.violations.filter((v) => !prefixKeys.has(`${v.file}:${v.line}`)), // token 腿（同点不重复报）
    ...reserved.filter(
      (v) => !prefixKeys.has(`${v.file}:${v.line}`) && !tokenKeys.has(`${v.file}:${v.line}`) && !formKeys.has(`${v.file}:${v.line}`)
    ),
    // 关键帧引用腿（E6#112）——同点不重复报（以先出的为准）
    ...keyframeRefs.violations.filter(
      (v) =>
        !prefixKeys.has(`${v.file}:${v.line}`) &&
        !tokenKeys.has(`${v.file}:${v.line}`) &&
        !formKeys.has(`${v.file}:${v.line}`) &&
        !reservedKeys.has(`${v.file}:${v.line}`)
    ),
    // 悬空名腿（E6#119）——同点不重复报（以先出的为准；fail-closed「未核验」落 plugin.json:1，与前缀腿重叠时让先出的说）
    ...danglingNames.violations.filter(
      (v) =>
        !prefixKeys.has(`${v.file}:${v.line}`) &&
        !tokenKeys.has(`${v.file}:${v.line}`) &&
        !formKeys.has(`${v.file}:${v.line}`) &&
        !reservedKeys.has(`${v.file}:${v.line}`) &&
        !kfKeys.has(`${v.file}:${v.line}`)
    ),
    // 自有类名悬空腿（E6#136）——同点不重复报（以先出的为准；fail-closed「无法判定」落 plugin.json:1，与前缀腿重叠时让先出的说）
    ...danglingOwnClasses.violations.filter(
      (v) =>
        !prefixKeys.has(`${v.file}:${v.line}`) &&
        !tokenKeys.has(`${v.file}:${v.line}`) &&
        !formKeys.has(`${v.file}:${v.line}`) &&
        !reservedKeys.has(`${v.file}:${v.line}`) &&
        !kfKeys.has(`${v.file}:${v.line}`) &&
        !danglingNameKeys.has(`${v.file}:${v.line}`)
    ),
  ];
  const legs: LintLeg[] = [
    { id: "linkdesk/no-hardcoded-hex（css + rgb/hsl 腿）", label: "check-css-hardcode", violations: css },
    { id: "linkdesk/no-hardcoded-font-size", label: "check-font-scale", violations: font },
    { id: "linkdesk/no-nonstandard-spacing", label: "check-spacing-grid", violations: spacing },
    {
      id: "linkdesk/no-reserved-class-name（裸定义类名/关键帧必须带本仓 <pluginId>- 前缀；宿主保留名、token 作用域、选择器形态、关键帧引用悬空、悬空名引用同 id）",
      label: "check-css-namespace",
      violations: namespace,
    },
    {
      id: "linkdesk/no-unowned-command-id（命令 id / 协议 id 必须带本仓 <pluginId>. 前缀，且不得占用宿主保留面）",
      label: "check-command-ownership",
      violations: commandOwnership.violations,
    },
    {
      id: "linkdesk/no-unowned-config-key（配置键不得占用宿主保留键；新键应带本仓 <pluginId>. 前缀）",
      label: "check-config-ownership",
      violations: configOwnership.violations,
    },
    {
      id: "linkdesk/no-unowned-appearance-id（外观族 id 不得占用宿主兜底外观 id；新 id 应带本仓 <pluginId>. 前缀）",
      label: "check-appearance-ownership",
      violations: appearanceOwnership.violations,
    },
    {
      id: "linkdesk/no-unowned-context-key（context 旗子不得占用宿主专用旗子；新旗子应带本仓 <pluginId>. 前缀）",
      label: "check-context-ownership",
      violations: contextOwnership.violations,
    },
    {
      id: "linkdesk/no-ui-css-import（组件样式由壳池 vendor 统一供给——插件源码不得 import @linkdesk/ui 的 css）",
      label: "check-ui-css-import",
      violations: uiCssImport,
    },
    {
      id: "linkdesk/no-global-key-listener（window/document 全局 keydown/keyup 监听判红——正解 = 容器 onKeyDown + tabIndex focus 分区；正当形态走 disable + 理由）",
      label: "check-global-key-listener",
      violations: globalKeys.violations,
    },
    {
      id: "linkdesk/no-native-title（JSX 里小写 HTML 标签上的原生 title= 判红——悬停提示统一走 data-hint / HintTip；确需原生 title 走 disable + 理由）",
      label: "check-native-title",
      violations: nativeTitle.violations,
    },
    {
      id: "linkdesk/no-menu-slot-case（菜单槽位 id 写成了宿主 MENU_SLOTS 的成员名而不是它的值——只差大小写的键在两条注册路径上都静默失效；宿主名单随包下发）",
      label: "check-menu-slot-case",
      violations: menuSlots.violations,
    },
    {
      id: "linkdesk/no-reserved-shell-error-code（插件不得自造壳保留错误码——壳码由壳产生，插件只用自己的业务码）",
      label: "check-error-envelope",
      violations: errorEnvelope.violations,
    },
    {
      id: "linkdesk/no-duplicate-nav（导航渲染单一实现——className 含 nav-item/label/count 只许 /shared/ 共享渲染件；正解 = 复用 SettingsNavList 形态；走 disable + 理由）",
      label: "check-duplicate-nav",
      violations: duplicateNav.violations,
    },
    {
      id: "linkdesk/no-raw-form-control（view 层裸 input/select/textarea 判红——正解 = InlineInput / SelectBox；走 disable + 理由）",
      label: "check-raw-form-control",
      violations: rawFormControl.violations,
    },
    {
      id: "linkdesk/no-cached-resolved-text（读取宿主已解析文本却无语言订阅——切语言会冻在旧语言；正解 useHostLanguage；WARN 参考）",
      label: "check-cached-resolved-text",
      violations: cachedResolvedText.violations,
    },
  ];
  const totalCheckViolations =
    css.length +
    font.length +
    spacing.length +
    namespace.length +
    commandOwnership.violations.length +
    configOwnership.violations.length +
    appearanceOwnership.violations.length +
    contextOwnership.violations.length +
    uiCssImport.length +
    uiMinAppVersion.length +
    globalKeys.violations.length +
    nativeTitle.violations.length +
    menuSlots.violations.length +
    errorEnvelope.violations.length +
    duplicateNav.violations.length +
    rawFormControl.violations.length +
    cachedResolvedText.violations.length;

  return {    files: results.length,
    eslintRows,
    legs,
    totalCheckViolations,
    tsconfigUsed: tsconfig ? tsconfig : null,
    pluginId: prefix.pluginId,
    pluginIdNote: prefix.pluginIdNote,
    tokenAdvisories: tokenScope.advisories,
    tokenCounts: { red: tokenScope.red.length, yellow: tokenScope.yellow.length },
    errorEnvelopeAdvisories: errorEnvelope.advisories,
    errorEnvelopeCounts: {
      bareThrows: errorEnvelope.bareThrows,
      reservedCodes: errorEnvelope.violations.length,
      reservedCodesAvailable: errorEnvelope.reservedCodesAvailable,
      reservedCodesSource: errorEnvelope.reservedCodesSource,
    },
    selectorFormCounts: { anchorless: selectorForm.anchorless.length, crossParty: selectorForm.crossParty.length },
    keyframeRefCounts: {
      refs: keyframeRefs.refs,
      dangling: keyframeRefs.dangling.length,
      allowed: keyframeRefs.allowed.length,
    },
    danglingNameCounts: {
      ldkRefs: danglingNames.ldkRefs,
      kfRefs: danglingNames.kfRefs,
      dangling: danglingNames.dangling.length,
      skippedInterp: danglingNames.skipped.interp,
      skippedDynamic: danglingNames.skipped.dynamic,
      notJudged: danglingNames.notJudgedCount,
      borrowedLdk: danglingNames.borrowedLdk,
      hostClassCount: danglingNames.hostClassCount,
      hostKeyframeCount: danglingNames.hostKeyframeCount,
    },
    danglingOwnClassCounts: {
      refs: danglingOwnClasses.ownRefs,
      defs: danglingOwnClasses.ownDefs,
      dangling: danglingOwnClasses.dangling.length,
      orphanSegments: danglingOwnClasses.orphanSegments,
      skippedInterp: danglingOwnClasses.skipped.interp,
      skippedDynamic: danglingOwnClasses.skipped.dynamic,
    },
    globalKeyCounts: { sites: globalKeys.sites.length, red: globalKeys.violations.length },
    nativeTitleCounts: { sites: nativeTitle.sites.length, red: nativeTitle.violations.length },
    menuSlotCounts: {
      hostSlots: menuSlots.hostSlotCount,
      sites: menuSlots.sites.length,
      red: menuSlots.violations.length,
    },
    retiredHints: retiredNames.hints,
    retiredLedger: retiredNames.ledger.found
      ? { file: retiredNames.ledger.file, found: true, retiredCount: retiredNames.ledger.retired.length }
      : { file: retiredNames.ledger.file, found: false, retiredCount: 0 },
    commandOwnershipCounts: {
      declared: commandOwnership.declaredIds.length,
      runtime: commandOwnership.runtimeIds.length,
      protocol: commandOwnership.protocolIds.length,
      bad: commandOwnership.sites.length,
    },
    hostReservedLedger: commandOwnership.hostLedger,
    configAdvisories: configOwnership.advisories,
    configOwnershipCounts: {
      declared: configOwnership.declaredKeys.length,
      defaults: configOwnership.defaultsKeys.length,
      runtime: configOwnership.runtimeIdentities.length,
      bad: configOwnership.red.length,
      advisory: configOwnership.yellow.length,
    },
    hostConfigLedger: configOwnership.hostLedger,
    appearanceAdvisories: appearanceOwnership.advisories,
    appearanceOwnershipCounts: {
      declaredRecipe: appearanceOwnership.declaredRecipeIds.length,
      declaredIconTheme: appearanceOwnership.declaredIconThemeIds.length,
      declaredSharedIcon: appearanceOwnership.declaredSharedIconIds.length,
      themeFileRecipe: appearanceOwnership.themeFileRecipeIds.length,
      themeFileColorway: appearanceOwnership.themeFileColorwayIds.length,
      bad: appearanceOwnership.red.length,
      advisory: appearanceOwnership.yellow.length,
    },
    hostAppearanceLedger: appearanceOwnership.hostLedger,
    contextAdvisories: contextOwnership.advisories,
    contextOwnershipCounts: {
      keys: contextOwnership.keys.length,
      bad: contextOwnership.red.length,
      advisory: contextOwnership.yellow.length,
      publicFace: contextOwnership.publicFace.length,
    },
    hostContextLedger: contextOwnership.hostLedger,
  };
}

/** 打印报告（人机双通道的即时反馈环）；返回进程退出码（真 error 才 1，WARN 永不 fail）。 */
export function renderPluginLintReport(report: PluginLintReport): string {
  const lines: string[] = [];

  const errors = report.eslintRows.filter((r) => r.severity === 2);
  const warnings = report.eslintRows.filter((r) => r.severity === 1);
  if (errors.length > 0) {
    lines.push(`❌ eslint ${errors.length} 处 error（语法致命错 / 作者自配 error 规则）——`);
    for (const r of errors) lines.push(`    ${r.file}:${r.line}:${r.column}  [${r.ruleId ?? "fatal"}]  ${r.message}`);
  }
  if (warnings.length > 0) {
    lines.push(`⚠ eslint 规则腿：${warnings.length} 处未处理偏离（${report.files} 文件）——均为 WARN，永不 fail build。`);
    for (const r of warnings) lines.push(`    ${r.file}:${r.line}:${r.column}  [${r.ruleId}]  ${r.message}`);
  } else if (errors.length === 0) {
    lines.push(`✅ eslint 规则腿：${report.files} 文件零偏离。`);
  }

  for (const leg of report.legs) {
    if (leg.violations.length === 0) {
      lines.push(`✅ ${leg.label}：零偏离。`);
      continue;
    }
    lines.push(`⚠ ${leg.label}：${leg.violations.length} 处未处理偏离——`);
    for (const v of leg.violations) {
      lines.push(`    ${v.file}:${v.line}  ${v.message}`);
    }
  }

  // 命名空间腿的前缀来源（E6#109h-b①）——目录名兜底时必须让作者看见（不许静默）
  if (report.pluginIdNote) lines.push(`\nℹ 命名空间腿的前缀来源：${report.pluginIdNote}`);

  // 🟡 token 作用域的黄灯建议（E6#109n-b）——**只报不拦**：不进腿报点，故不影响 CI 结论
  if (report.tokenAdvisories.length > 0) {
    lines.push(
      `\n🟡 check-css-namespace（token 作用域）：${report.tokenAdvisories.length} 处**建议**（不拦 build）——` +
        `文档级定义但名字自带本仓前缀（V6）：没人跟你抢这个名字，但「写在 \`:root\`」这件事本身没有理由；` +
        `搬进自己的根类之下，作用域从整个文档缩回自己的子树。`,
    );
    for (const v of report.tokenAdvisories) lines.push(`    ${v.file}:${v.line}  ${v.message}`);
  }

  // 🟡 T14 错误信封：裸 throw 只提示不拦；保留码判据是否空转必须让作者看见（⛔ 静默）
  if (report.errorEnvelopeAdvisories.length > 0) {
    lines.push(
      `\n🟡 check-error-envelope：${report.errorEnvelopeAdvisories.length} 处裸 \`throw new Error\`（**提示、不拦**）——` +
        `业务失败改用 \`pluginError({ code, message, hint? })\`（@linkdesk/plugin-sdk/runtime）：` +
        `裸 Error 到门外只剩 EUNKNOWN，AI 只能从中文猜。`,
    );
    for (const v of report.errorEnvelopeAdvisories) lines.push(`    ${v.file}:${v.line}  ${v.message}`);
  }
  const ee = report.errorEnvelopeCounts;
  lines.push(
    `\n${ee.reservedCodesAvailable ? (ee.reservedCodes === 0 ? "✅" : "⚠") : "🟡"} check-error-envelope（保留码）：` +
      (ee.reservedCodesAvailable
        ? `自造壳保留码 ${ee.reservedCodes} 处（来源 ${ee.reservedCodesSource}）。`
        : `判据**空转**——壳保留码清单还没接到（等 @linkdesk/contracts 的 SHELL_ERROR_CODES）；SDK ⛔ 本地另存字面量表。`),
  );

  // 选择器形态判据的计数（E6#109o-b）——两条都进腿报点 ⇒ 这里只在**零违规**时补一句确认
  const sf = report.selectorFormCounts;
  if (sf.anchorless === 0 && sf.crossParty === 0) {
    lines.push(
      `\n✅ check-css-namespace（选择器形态 · S2/S3）：无锚选择器 0 ／ 跨方命中不带自有锚 0` +
        `——插件 CSS 里没有「不需要同名就能撞」的选择器（元素/通配/属性/伪类/伪元素/id 一视同仁）。`
    );
  }

  // 关键帧引用判据的读数（E6#112）——壳侧判据⑧ 的同源另一半（那边宿主域＋共享组件域，本处插件域）
  const kf = report.keyframeRefCounts;
  lines.push(
    `\n✅ check-css-namespace（关键帧引用 · E6#112）：引用点 ${kf.refs} 处 ／ 允许集 ${kf.allowed} 个名字` +
      `（本仓 \`@keyframes\` ＋ 宿主保留账）——` +
      (kf.dangling === 0
        ? `无悬空引用（动画不会「静默消失」）。`
        : `${kf.dangling} 处**悬空**（引用的名字在允许集里找不到 ⇒ 动画静默消失）。`),
  );

  // 悬空名判据的读数（E6#119）——格 1 尺子的作者侧移植（三份同口径，`锚⑩` 钉住）
  const dn = report.danglingNameCounts;
  lines.push(
    `\n${dn.dangling === 0 ? "✅" : "⚠"} check-css-namespace（悬空名 · E6#119）：\`ldk-*\` 引用 ${dn.ldkRefs} 处 ／ ` +
      `关键帧引用 ${dn.kfRefs} 处 ／ **悬空 ${dn.dangling} 处**——宿主定义集 ${dn.hostClassCount} 类名 ＋ ${dn.hostKeyframeCount} 关键帧（随包下发）。` +
      `射程外如实计数：插值模板跳过 ${dn.skippedInterp} ／ 动态拼接跳过 ${dn.skippedDynamic} ／ 非 \`ldk-*\` 未判 ${dn.notJudged}` +
      `（自有命名空间 / DOM 钩子 / 第三方内联）。` +
      (dn.borrowedLdk.length > 0
        ? `⚠ 借用宿主命名空间（\`ldk-*\` 自己定义）：${dn.borrowedLdk.join(" · ")}——归前缀腿判，此处不判悬空。`
        : ``) +
      (dn.dangling === 0 ? `发布后不会静默丢样式。` : `悬空站点见上方腿报点（修法两步：换名/补定义 ＋ 重新打包发版）。`),
  );

  // 🟡 退役名提示（E6#119）——`retired[]` 不是黑名单：只提示、⛔ 永不拒绝（不进任何腿报点）
  if (report.retiredLedger && !report.retiredLedger.found) {
    lines.push(
      `\n⚠ 退役登记账没读到（${report.retiredLedger.file}）——退役名提示本轮**空转**。` +
        `SDK 安装不完整？重装 @linkdesk/plugin-sdk 后再跑。`,
    );
  }
  if (report.retiredHints.length > 0) {
    lines.push(
      `\nℹ 退役名提示（E6#119 · 只提示、不会拦你）：本仓有 ${report.retiredHints.length} 处还在引用**已退役**的宿主名字——` +
        `宿主不因它拒载你（退役 ≠ 删除），但新名字那套语义你的插件已经拿不到了。建议升依赖＋改用替身＋重发一版。`,
    );
    for (const h of report.retiredHints) {
      lines.push(`    ${h.file}:${h.line}  \`${h.name}\`（${h.since} 起退役）⇒ 建议改用 \`${h.replacedBy}\``);
    }
  }

  // 🟡 E6#111b（1.32）命令/协议 id 归属：读数 ＋ 账的加载实况（判据② 的输入来自账——账没读到必须让作者看见）
  const co = report.commandOwnershipCounts;
  lines.push(
    `\n🟡 check-command-ownership（命令/协议 id 归属 · 1.49 起收紧为红）：` +
      `声明面 ${co.declared} 名 ／ 运行时面 ${co.runtime} 名 ／ 协议面 ${co.protocol} 名——` +
      (co.bad === 0
        ? `无不合规站点。`
        : `${co.bad} 处不合规（不带本仓 <pluginId>. 前缀，或占用宿主保留面）。`),
  );
  if (report.hostReservedLedger && !report.hostReservedLedger.found) {
    lines.push(
      `    ⚠ 宿主保留面账没读到（${report.hostReservedLedger.file}）——判据②（不得占用宿主保留面）本轮**空转**。` +
        `SDK 安装不完整？重装 @linkdesk/plugin-sdk 后再跑。`,
    );
  }

  // 🟡 E6#111d（1.34）配置键归属：黄灯建议（判据②）＋ 三面读数
  if (report.configAdvisories.length > 0) {
    lines.push(
      `
🟡 check-config-ownership（配置键归属 · 新键不带本仓前缀）：${report.configAdvisories.length} 处**建议**（不拦 build）——` +
        `键是用户数据面，同名键被两个插件声明时只有一个能生效；改成"<你的 pluginId>.<名字>"归属才唯一。`,
    );
    for (const v of report.configAdvisories) lines.push(`    ${v.file}:${v.line}  ${v.message}`);
  }
  const cfg = report.configOwnershipCounts;
  lines.push(
    `
🔴 check-config-ownership（配置键归属）：` +
      `声明面 ${cfg.declared} 键 ／ 弱默认值面 ${cfg.defaults} 键 ／ 运行时面 ${cfg.runtime} 身份——` +
      (cfg.bad === 0
        ? `无占用宿主保留键的站点。`
        : `${cfg.bad} 处占用**宿主保留键**（宿主的 app.* 设置面，运行时会直接拒绝注册）。`) +
      (cfg.advisory > 0 ? `另有 ${cfg.advisory} 处前缀建议（见上）。` : ``),
  );
  if (report.hostConfigLedger) {
    lines.push(
      `    账 configKeys ${report.hostConfigLedger.configKeys} 个 ／ 伪身份 ${report.hostConfigLedger.pseudoPluginIds} 个` +
        (report.hostConfigLedger.found ? `（${report.hostConfigLedger.file}）` : `　⚠ 账没读到——判据① 本轮**空转**`),
    );
  }

  // 🟡 E6#111f（1.36）外观族 id 归属：黄灯建议（判据①）＋ 两面读数 ＋ 四栏账的加载实况
  if (report.appearanceAdvisories.length > 0) {
    lines.push(
      `\n🟡 check-appearance-ownership（外观族 id 归属 · 1.49 起收紧为红）：${report.appearanceAdvisories.length} 处**建议**（不拦 build）——` +
        `配方 / 配色 / 共享图标 id 是**全局名册的键**：同名 id 被两个插件声明时只有一个能生效（壳 1.36 起"先者保留"，后到者被拒）。` +
        `改成"<你的 pluginId>.<名字>"（只换第一段、词干零变化）归属才唯一。`,
    );
    for (const v of report.appearanceAdvisories) lines.push(`    ${v.file}:${v.line}  ${v.message}`);
  }
  const ap = report.appearanceOwnershipCounts;
  lines.push(
    `\n🔴 check-appearance-ownership（外观族 id 归属）：` +
      `声明面 配方 ${ap.declaredRecipe} ／ 图标主题 ${ap.declaredIconTheme} ／ 共享图标 ${ap.declaredSharedIcon} 名，` +
      `主题文件面 配方 ${ap.themeFileRecipe} ／ 配色 ${ap.themeFileColorway} 名——` +
      (ap.bad === 0
        ? `无占用宿主兜底外观 id 的站点。`
        : `${ap.bad} 处占用**宿主兜底外观 id**（宿主保底主题面，壳运行时会直接拒绝注册这条 id）。`) +
      (ap.advisory > 0 ? `另有 ${ap.advisory} 处前缀建议（见上）。` : ``),
  );
  if (report.hostAppearanceLedger) {
    const hl = report.hostAppearanceLedger;
    lines.push(
      `    账 兜底配方 ${hl.appearanceRecipeIds} ／ 兜底配色 ${hl.appearanceColorwayIds} ／ 保底图标主题 ${hl.appearanceIconThemeIds} ／ ` +
        `哨兵 ${hl.appearanceSentinels} ／ 证照 ${hl.appearanceIdGrants} 条` +
        (hl.found ? `（${hl.file}）` : `　⚠ 账没读到——判据② 本轮**空转**`),
    );
  }

  // 🟡 E6#111h（1.38）上下文旗子归属：黄灯建议（判据③）＋ 一面读数 ＋ 两段账的加载实况
  if (report.contextAdvisories.length > 0) {
    lines.push(
      `\n🟡 check-context-ownership（上下文旗子归属 · 1.49 起收紧为红）：${report.contextAdvisories.length} 处**建议**（不拦 build）——` +
        `旗子是**全局名册的键**：同名旗子被两个插件设时后写者静默胜出（壳运行时只出声、不拦——旗子是**状态写**，` +
        `后写者覆盖前写者是正常行为）。改成"<你的 pluginId>.<名字>"（只换第一段、词干零变化）归属才唯一。`,
    );
    for (const v of report.contextAdvisories) lines.push(`    ${v.file}:${v.line}  ${v.message}`);
  }
  const ck = report.contextOwnershipCounts;
  lines.push(
    `\n🔴 check-context-ownership（上下文旗子归属）：` +
      `运行时面 ${ck.keys} 个旗子名——` +
      (ck.bad === 0
        ? `无占用**宿主专用**旗子的站点。`
        : `${ck.bad} 处占用**宿主专用旗子**（宿主的菜单/命令面板显隐条件，会被你的值改写而两边都不报错）。`) +
      (ck.advisory > 0 ? `另有 ${ck.advisory} 处前缀建议（见上）。` : ``) +
      (ck.publicFace > 0
        ? `\n    🟠 ${ck.publicFace} 处设的是**宿主公开约定面**旗子（宿主 when 读、写的人是插件——如官方 settings 的齿轮菜单）` +
          `⇒ **不判、不拦**（登记即可）。`
        : ``),
  );
  if (report.hostContextLedger) {
    const hc = report.hostContextLedger;
    lines.push(
      `    账 宿主专用 ${hc.contextKeysHostOnly} 个 ／ 宿主公开约定面 ${hc.contextKeysPublic} 个` +
        (hc.found ? `（${hc.file}）` : `　⚠ 账没读到——判据① 本轮**空转**`),
    );
  }

  lines.push(
    `\n门禁 = 警告不是封锁（07 §六·三档）：未处理偏离可修可绕——知情绕行写标准注释\n` +
      `  // eslint-disable-next-line ${LEG_HINT_ID} -- 理由   （行级）\n` +
      `  /* eslint-disable ${LEG_HINT_ID} -- 内容画布 */   （文件级：内容/画布整文件豁免）\n` +
      `WARN 永不 fail build/上传；偏离标签随包可见（市场层读取 disable 注释）。`
  );
  return lines.join("\n");
}
