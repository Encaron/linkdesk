/**
 * check 腿——**显示文本解析后必须随语言变更重取**（T3-5，2026-11-30 用户拍板）。
 *
 * ── 事故（判据出生证明）──
 * ① 插件市场（2026-11-24，`8bd10d012`）：「注册面保留原文，语言切换即时生效（市场走 list resolved 视图）」
 *    ——当时只在市场仓内部修，**没有抽成共享机制**（违反「一次到位／未雨绸缪」）。
 * ② 设置插件快捷键页（2026-11-30）：宿主边界解析命令 category 后**存进组件 state**，
 *    语言切换无人重取 ⇒ 分节标题冻在旧语言（用户：「翻译问题讲了 800 遍」）。
 * 同一个病第二次复发——根因不是字典缺（静态覆盖扫过：官方 14 仓 + 壳 ≈ 100%），
 * 而是**「解析一次就缓存、切语言不重拉」这个行为没有任何机械腿能看见**。
 *
 * ── 判据（WARN 级；跨文件语义判不了，只判「同文件有没有语言订阅」）──
 *   .ts/.tsx 里出现 **宿主已解析文本的读取面**（`getCommands(` / `pluginManager.list(` /
 *   `resolvePluginManifestForDisplay(` / `resolvePluginDisplayText(`），
 *   且同文件**没有**以下任一「语言变更信号」：
 *     · `useHostLanguage`（@linkdesk/ui 共享 hook，正解）
 *     · `languageChanged`
 *     · `onDidChangeConfiguration`
 *     · `app.language`
 *   ⇒ 提示：这份已解析文本会被缓存，切语言不会更新；请订阅语言变更后重取（或直接用 useHostLanguage）。
 *
 * ⚠️ 诚实边界（⛔ 别把它当判决书）：同文件订阅 ≠ 真的重取（可能订阅了别的键）；
 *    没有订阅也不一定错（纯一次性展示且随重渲染刷新）。**WARN 仅供参考**，不拦 CI。
 *    正解是消费方用共享 hook；本腿只是「同类第三次复发」的报警器。
 *
 * ── 豁免 ──
 * // eslint-disable-next-line linkdesk/no-cached-resolved-text -- 理由（理由必填）
 */
import {
  collectFiles,
  isTestOrMockRel,
  readSource,
  relPath,
  countNewlines,
  type CheckViolation,
} from "./scan.js";
import { buildDisableIndex, isDisabled, CHECK_IDS } from "./disable.js";

export const CACHED_RESOLVED_TEXT_ID = CHECK_IDS.cachedResolvedText;

const EXT = [".ts", ".tsx"];

/** 宿主已解析文本的读取面 */
const RESOLVED_READ = /\b(getCommands\s*\(|pluginManager\s*[?]?\.\s*list\s*\(|resolvePluginManifestForDisplay\s*\(|resolvePluginDisplayText\s*\()/g;

/** 语言变更信号（任一出现即视为有订阅意识） */
const LANG_SIGNAL = /(useHostLanguage|languageChanged|onDidChangeConfiguration|app\.language)/;

export interface CachedResolvedTextSite {
  file: string;
  line: number;
  api: string;
}

export function findCachedResolvedTextSites(src: string, rel: string): CachedResolvedTextSite[] {
  if (LANG_SIGNAL.test(src)) return [];
  const out: CachedResolvedTextSite[] = [];
  for (const m of src.matchAll(RESOLVED_READ)) {
    const line = countNewlines(src.slice(0, m.index ?? 0)) + 1;
    out.push({ file: rel, line, api: m[1].replace(/\s+/g, "") });
  }
  return out;
}

export interface CachedResolvedTextReport {
  sites: CachedResolvedTextSite[];
  violations: CheckViolation[];
}

export function runCachedResolvedTextCheck(root: string): CachedResolvedTextReport {
  const report: CachedResolvedTextReport = { sites: [], violations: [] };
  for (const abs of collectFiles(root, EXT)) {
    const rel = relPath(root, abs);
    if (isTestOrMockRel(rel)) continue;
    const src = readSource(abs);
    const disabled = buildDisableIndex(src, [CACHED_RESOLVED_TEXT_ID]);
    for (const site of findCachedResolvedTextSites(src, rel)) {
      report.sites.push(site);
      if (isDisabled(disabled, site.line, CACHED_RESOLVED_TEXT_ID)) continue;
      report.violations.push({
        file: rel,
        line: site.line,
        message:
          `读取宿主已解析文本（${site.api}）但同文件没有语言变更订阅（${rel}:${site.line}）。` +
          `已解析文本会被缓存——切语言不会更新（同类第二次复发：插件市场 8bd10d012 修在仓内、设置页 2026-11-30 又中）。` +
          `正解：import { useHostLanguage } from "@linkdesk/ui" 并用其版本号触发重取；或订阅 languageChanged / onDidChangeConfiguration("app.language")。` +
          `确属一次性展示 = // eslint-disable-next-line ${CACHED_RESOLVED_TEXT_ID} -- 理由（理由必填）。`,
      });
    }
  }
  report.violations.sort((x, y) => x.file.localeCompare(y.file) || x.line - y.line);
  return report;
}
