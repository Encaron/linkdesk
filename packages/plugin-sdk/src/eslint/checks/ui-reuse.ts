/**
 * check 腿（双判据）——**归一化组件复用**（T3-3，2026-11-30 用户拍板「归一化必须上机械检查」）。
 *
 * ── 事故（判据的出生证明）──
 * settings 1.0.60：快捷键页自造了第二个导航（设置页 nav 有 PluginIcon＋中文显示名，
 * 快捷键页 nav 是 pluginId 原文无图标）＋侧栏计数含被折叠的行 ⇒「报 1 点进去 0」。
 * 用户：「我很强调的归一化，你没有做到……值得记入。机械规定 机械检查必须要做。」
 *
 * ── 判据 ① `no-duplicate-nav`：导航渲染单一实现 ──
 * JSX `className` 含 `nav-item` / `nav-label` / `nav-count` 片段的元素，只允许出现在**共享渲染件**
 * （文件路径含 `/shared/`）里——其他任何文件 = 红。正解 = 复用共享渲染件
 * （settings = `src/views/shared/SettingsNavList.tsx` 形态：items 契约 {key,label,count,iconManifest,iconPluginId}）。
 * 豁免 = // eslint-disable-next-line linkdesk/no-duplicate-nav -- 理由（理由必填）。
 *
 * ── 判据 ② `no-raw-form-control`：view 层裸表单控件 ──
 * 小写 JSX `<input` / `<select` / `<textarea` 判红——正解 = InlineInput / SelectBox（@linkdesk/ui）。
 * 豁免 = // eslint-disable-next-line linkdesk/no-raw-form-control -- 理由（理由必填）。
 *
 * ── 计数诚实（T3-3d）──
 * 侧栏计数 ≡ 主区可见行数属**运行期断言**（组件测试），静态扫描够不着——由消费仓组件测试守
 * （settings 仓 T1-R2）；本腿守「单一实现」这一结构前提：折叠/双导航这类结构坑先被拦住。
 *
 * ── 锚（跨包同源，照 no-native-title 锚⑪ 形态）──
 * ① 导航渲染单一实现：className 含 nav-item/nav-label/nav-count 只许在 /shared/ 渲染件
 * ② view 层裸 input/select/textarea 判红，正解 InlineInput/SelectBox
 * ③ 豁免 = // eslint-disable-next-line linkdesk/no-duplicate-nav -- 理由（理由必填）
 * ④ 豁免 = // eslint-disable-next-line linkdesk/no-raw-form-control -- 理由（理由必填）
 */
import {
  collectFiles,
  isTestOrMockRel,
  readSource,
  stripComments,
  stripLineComments,
  countNewlines,
  relPath,
  type CheckViolation,
} from "./scan.js";
import { buildDisableIndex, isDisabled, CHECK_IDS } from "./disable.js";

export const DUPLICATE_NAV_ID = CHECK_IDS.navSingleImplementation;
export const RAW_FORM_CONTROL_ID = CHECK_IDS.rawFormControl;

const EXT = [".tsx", ".jsx"];

/** 剥注释（等长替换 ⇒ 行号不漂移；`https://` 的 `//` 不误伤——与其余腿同口径） */
function cleanSource(src: string): string {
  return stripLineComments(stripComments(src));
}

/** JSX 开标签的名字；返回 null 表示这里不是开标签 */
function tagNameAt(s: string, i: number): string | null {
  const m = /^<([A-Za-z_][\w.$]*)/.exec(s.substring(i, i + 64));
  return m ? m[1] : null;
}

/** 从标签名之后找**本标签**的收尾 `>`（跳过字符串/模板字面量、跳过 `{}` 内的任意 `>`） */
function tagEnd(s: string, from: number): number {
  let depth = 0;
  for (let j = from; j < s.length; j++) {
    const ch = s[j];
    if (ch === '"' || ch === "'" || ch === "`") {
      const q = ch;
      j++;
      while (j < s.length && s[j] !== q) {
        if (s[j] === "\\") j++;
        j++;
      }
      continue;
    }
    if (ch === "{") depth++;
    else if (ch === "}") depth--;
    else if (ch === ">" && depth === 0) return j;
  }
  return -1;
}

/** 从开标签文本里取 className 的引号内值（字面量字符串/模板——表达式形态取不到则不算） */
function classNameValue(tagText: string): string | null {
  const m = /className\s*=\s*(?:"([^"]*)"|'([^']*)'|{`([^`]*)`})/.exec(tagText);
  if (!m) return null;
  return m[1] ?? m[2] ?? m[3] ?? null;
}

const NAV_TOKEN_RE = /nav-(item|label|count)/;

export interface UiReuseSite {
  file: string;
  line: number;
  kind: "duplicate-nav" | "raw-form-control";
  tag: string;
}

export interface UiReuseReport {
  sites: UiReuseSite[];
  violations: CheckViolation[];
}

/**
 * 双判据扫描：① className 含 nav 片段且文件不在 /shared/ → duplicate-nav；
 * ② 小写 `<input|select|textarea` → raw-form-control（同 no-native-title 的小写判据）。
 */
export function findUiReuseSites(src: string, rel: string): UiReuseSite[] {
  const cleaned = cleanSource(src);
  const out: UiReuseSite[] = [];
  const inShared = rel.includes("/shared/");
  let i = 0;
  while (i < cleaned.length) {
    const lt = cleaned.indexOf("<", i);
    if (lt === -1) break;
    const tag = tagNameAt(cleaned, lt);
    if (!tag) {
      i = lt + 1;
      continue;
    }
    const end = tagEnd(cleaned, lt + 1 + tag.length);
    if (end === -1) {
      i = lt + 1;
      continue;
    }
    const tagText = cleaned.slice(lt, end + 1);
    const line = countNewlines(cleaned.slice(0, lt)) + 1;
    if (/^[a-z]/.test(tag)) {
      // 判据 ②：小写 DOM 表单控件（InlineInput/SelectBox 接管）
      if (/^<(input|select|textarea)[\s>/]/.test(tagText)) {
        out.push({ file: rel, line, kind: "raw-form-control", tag });
      }
      // 判据 ①：className 含导航身份片段，且不在共享渲染件
      if (!inShared) {
        const cn = classNameValue(tagText);
        if (cn && NAV_TOKEN_RE.test(cn)) {
          out.push({ file: rel, line, kind: "duplicate-nav", tag });
        }
      }
    }
    i = end + 1;
  }
  return out;
}

function collect(root: string): UiReuseReport {
  const report: UiReuseReport = { sites: [], violations: [] };
  for (const abs of collectFiles(root, EXT)) {
    const rel = relPath(root, abs);
    if (isTestOrMockRel(rel)) continue; // 与其余腿同口径：测试夹具里的 JSX 不是真界面
    const src = readSource(abs);
    const disabled = buildDisableIndex(src, [DUPLICATE_NAV_ID, RAW_FORM_CONTROL_ID]);
    for (const site of findUiReuseSites(src, rel)) {
      report.sites.push(site);
      const why =
        site.kind === "duplicate-nav"
          ? `导航渲染必须走共享渲染件单一实现（settings = src/views/shared/SettingsNavList.tsx 形态，items 契约 {key,label,count,iconManifest,iconPluginId}）——自造第二个导航＝图标/显示名两套尺（1.0.60 事故）。`
          : `裸 <${site.tag}> 由浏览器渲染——正解 = InlineInput / SelectBox（@linkdesk/ui）。`;
      if (isDisabled(disabled, site.line, site.kind === "duplicate-nav" ? DUPLICATE_NAV_ID : RAW_FORM_CONTROL_ID)) continue;
      report.violations.push({
        file: site.file,
        line: site.line,
        message: `${site.kind === "duplicate-nav" ? "自造导航（nav-item/label/count 渲染不在共享渲染件）" : `裸 <${site.tag}>`}（${site.file}:${site.line}）。${why}`,
      });
    }
  }
  report.violations.sort((x, y) => x.file.localeCompare(y.file) || x.line - y.line);
  return report;
}

export function runNoDuplicateNavCheck(root: string): UiReuseReport {
  const full = collect(root);
  return {
    sites: full.sites.filter((s) => s.kind === "duplicate-nav"),
    violations: full.violations.filter((v) => v.message.includes("自造导航")),
  };
}

export function runRawFormControlCheck(root: string): UiReuseReport {
  const full = collect(root);
  return {
    sites: full.sites.filter((s) => s.kind === "raw-form-control"),
    violations: full.violations.filter((v) => v.message.startsWith("裸 <")),
  };
}
