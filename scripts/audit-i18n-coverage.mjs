#!/usr/bin/env node
/**
 * 只报不拦 audit——**我自己的软件本体＋全部官方插件仓：中英翻译覆盖**（2026-11-30 用户硬要求）。
 *
 * 用法：
 *   node scripts/audit-i18n-coverage.mjs                 # 全量：壳本体 + 官方插件容器
 *   node scripts/audit-i18n-coverage.mjs --json          # 机器可读
 *   node scripts/audit-i18n-coverage.mjs --self-test     # 负控自测（fixtures，不联网）
 *
 * 判据（用户口径原话）：「我自己所有的这十几个插件以及软件本体所应有的机械检查归一化必须要有……
 *   必须有对应的英文翻译」——第三方作者不在射程（管不了也不该管）。
 *
 * 盘什么：
 *   ① **壳本体**：`src/**` 里 `t("中文…")` 的键 ⊆ 壳词典（lang-defaults 仓 `en.json`，官方语言包）。
 *   ② **官方各仓**：`src/**` 的 `t("中文…")` 键 ⊆ 该仓 `i18n/en.json`（或根 `en.json`）。
 *   ③ 附带：有源码但**完全没有字典文件**的仓直接报「无字典」。
 *
 * ⚠️ 能力边界（如实）：本脚本只判**静态键覆盖**；「切语言实时刷新」是行为面（tsx 运行时），
 *    由 SDK 腿 `linkdesk/no-cached-resolved-text`（WARN）＋共享 hook `useHostLanguage` 守。
 * ⛔ 不进 `npm run check` 链（要读仓库外插件容器，与 audit:plugin-* 家族同口径）。
 */

import { readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join, resolve, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OFFICIAL = "E:/linkdesk-plugins/official";
const LANG_DEFAULTS_EN = join(OFFICIAL, "lang-defaults", "en.json");

/** 从源码收集 t("中文") 键（排除测试） */
export function collectKeys(dir) {
  const out = new Set();
  const CJK = /[\u4e00-\u9fff]/;
  const walk = (d) => {
    let entries;
    try {
      entries = readdirSync(d, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (e.name === "node_modules" || e.name === "dist" || e.name.startsWith(".")) continue;
      const p = join(d, e.name);
      if (e.isDirectory()) {
        walk(p);
        continue;
      }
      if (!/\.(ts|tsx)$/.test(e.name) || /\.(test|spec)\.(ts|tsx)$/.test(e.name)) continue;
      let s;
      try {
        s = readFileSync(p, "utf8");
      } catch {
        continue;
      }
      for (const m of s.matchAll(/(?<![A-Za-z_$])t\(\s*"([^"]*)"\s*[,)]/g)) {
        // 🔴 源码字面量里的转义要还原（两个反斜杠 → 一个）——否则带反斜杠的键会被误判「缺译」
        //    （2026-11-30 实测：marketplace 唯一「缺译」就是这条假阳性）。
        const key = m[1].replace(/\\\\/g, "\\").replace(/\\"/g, '"');
        if (CJK.test(key)) out.add(key);
      }
    }
  };
  walk(dir);
  return out;
}

function loadDict(path) {
  if (!existsSync(path)) return null;
  try {
    return new Set(Object.keys(JSON.parse(readFileSync(path, "utf8"))));
  } catch {
    return null;
  }
}

function auditRepo(name, dir, dictPaths) {
  const src = join(dir, "src");
  if (!existsSync(src)) return { name, skipped: "无 src" };
  const keys = collectKeys(src);
  let dict = null;
  let used = null;
  for (const rel of dictPaths) {
    dict = loadDict(join(dir, rel));
    if (dict) {
      used = rel;
      break;
    }
  }
  if (keys.size === 0) return { name, total: 0, missing: [], dict: used };
  if (!dict) return { name, total: keys.size, missing: [...keys], dict: null, noDict: true };
  const missing = [...keys].filter((k) => !dict.has(k));
  return { name, total: keys.size, missing, dict: used };
}

export function runAudit() {
  const results = [];
  // ① 壳本体（字典 = lang-defaults 官方语言包）
  const shellDict = loadDict(LANG_DEFAULTS_EN);
  const shellKeys = collectKeys(join(ROOT, "src"));
  results.push({
    name: "（壳本体）",
    total: shellKeys.size,
    missing: shellDict ? [...shellKeys].filter((k) => !shellDict.has(k)) : [...shellKeys],
    dict: shellDict ? "lang-defaults/en.json" : null,
    noDict: !shellDict,
  });
  // ② 官方各仓
  if (existsSync(OFFICIAL)) {
    for (const d of readdirSync(OFFICIAL)) {
      const dir = join(OFFICIAL, d);
      if (!existsSync(join(dir, "plugin.json"))) continue;
      results.push(auditRepo(d, dir, ["i18n/en.json", "en.json"]));
    }
  } else {
    results.push({ name: "（官方容器）", skipped: `不在场：${OFFICIAL}` });
  }
  return results;
}

function print(results) {
  let missingTotal = 0;
  console.log("═══ 我自己的仓库：中英翻译覆盖（只报不拦）═══");
  for (const r of results) {
    if (r.skipped) {
      console.log(`· ${r.name}：${r.skipped}`);
      continue;
    }
    const bad = r.missing.length;
    missingTotal += bad;
    const tag = r.noDict ? "❌ 无字典" : bad === 0 ? "✅" : `❌ 缺 ${bad}`;
    console.log(
      `· ${r.name}：t() 键 ${r.total}，字典 ${r.dict ?? "—"} —— ${tag}` +
        (bad && bad <= 5 ? `（${r.missing.join(" · ")}）` : ""),
    );
  }
  console.log(`合计缺译：${missingTotal}`);
  console.log("⚠️ 本尺只判静态键覆盖；切语言实时刷新 = SDK 腿 no-cached-resolved-text + useHostLanguage。");
}

function selfTest() {
  const base = join(process.env.TEMP ?? "/tmp", `i18n-cov-${Date.now()}`);
  // 造两份夹具：一份覆盖齐、一份缺 1
  const ok = join(base, "repo-ok");
  const bad = join(base, "repo-bad");
  for (const [dir, dict] of [
    [ok, { "打开": "Open" }],
    [bad, {}],
  ]) {
    mkdirSync(join(dir, "src"), { recursive: true });
    mkdirSync(join(dir, "i18n"), { recursive: true });
    writeFileSync(join(dir, "src", "a.tsx"), 'const x = t("打开");\n', "utf8");
    writeFileSync(join(dir, "i18n", "en.json"), JSON.stringify(dict), "utf8");
  }
  const a = auditRepo("ok", ok, ["i18n/en.json"]);
  const b = auditRepo("bad", bad, ["i18n/en.json"]);
  const pass = a.missing.length === 0 && b.missing.length === 1 && b.missing[0] === "打开";
  rmSync(base, { recursive: true, force: true });
  if (!pass) {
    console.error("self-test 红", { a, b });
    process.exit(1);
  }
  console.log("self-test 绿：覆盖齐=0 缺译=1（键名准）");
}

const argv = process.argv.slice(2);
if (argv.includes("--self-test")) {
  selfTest();
  process.exit(0);
}
const results = runAudit();
if (argv.includes("--json")) console.log(JSON.stringify(results, null, 2));
else print(results);
