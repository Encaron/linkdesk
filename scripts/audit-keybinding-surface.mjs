#!/usr/bin/env node
/**
 * 只报不拦 audit：**键盘快捷键页消费面盘点**（2026-11-30 · 快捷键页改版案 T3-1）。
 *
 * 用法：
 *   node scripts/audit-keybinding-surface.mjs              # 全量盘点（壳 + 官方插件容器）
 *   node scripts/audit-keybinding-surface.mjs --offline    # 跳过插件容器（只盘壳，明示降级）
 *   node scripts/audit-keybinding-surface.mjs --json       # 机器可读汇总
 *   node scripts/audit-keybinding-surface.mjs --self-test  # 负控真跑（fixtures 断言）
 *
 * ⛔ 不接 check 链——审计是尺子不是门；红灯含义 = 「快捷键页会把什么端给用户」，供改版与 T3-2 铺装对账。
 *
 * 盘什么：
 *   ① 壳命令（静态扫 src/core/commands/** 的 registerCommand/registerShellLocalCommand 注册块）：
 *      缺 category 清单 / hiddenInKeybindings 清单 / when:"false" 程序性命令与 hidden 标记的对账；
 *   ② 官方插件 manifest（`E:/linkdesk-plugins/official/<id>/plugin.json`，容器不在场则跳过并注明）：
 *      contributes.commands 缺 category 清单（03 归一台账 v2 落地后的零缺口对账尺）。
 *
 * 🔴 判据纪律（硬约束 10 镜像）：本脚本**只读现场**，⛔ 不内置任何插件 id 名单／组名名单——
 *    分组是否合理由 03 台账定，这里只报「声明了没有」。
 */

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PLUGINS_DIR = "E:/linkdesk-plugins/official";

/* ── 括号平衡扫描：从 `open` 的 `(` 起取整个调用实参（含嵌套对象/数组） ── */
function extractCall(src, openIdx) {
  let depth = 0;
  for (let i = openIdx; i < src.length; i++) {
    const c = src[i];
    if (c === "(") depth++;
    else if (c === ")") {
      depth--;
      if (depth === 0) return src.slice(openIdx + 1, i);
    }
  }
  return null;
}

/** 从一个注册调用的实参文本里提取注册块（第二个实参的对象字面量） */
function extractObject(argsText) {
  const brace = argsText.indexOf("{");
  if (brace < 0) return null;
  let depth = 0;
  for (let i = brace; i < argsText.length; i++) {
    const c = argsText[i];
    if (c === "{") depth++;
    else if (c === "}") {
      depth--;
      if (depth === 0) return argsText.slice(brace, i + 1);
    }
  }
  return null;
}

const REG_CALL = /register(?:Command|ShellLocalCommand)\s*\(/g;
const FIELD = (block, name) => {
  const m = block.match(new RegExp(`\\b${name}\\s*:\\s*([^,\\n}]+)`));
  return m ? m[1].trim().replace(/^["']|["']$/g, "") : undefined;
};

function scanShellCommands() {
  const dir = join(ROOT, "src/core/commands");
  const out = [];
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith(".ts") && !e.name.endsWith(".test.ts")) {
        const src = readFileSync(p, "utf8");
        for (const m of src.matchAll(REG_CALL)) {
          const args = extractCall(src, m.index);
          if (!args) continue;
          const block = extractObject(args);
          if (!block) continue;
          const id = FIELD(block, "id");
          if (!id) continue;
          out.push({
            id,
            file: relative8(p),
            category: FIELD(block, "category"),
            hidden: /\bhiddenInKeybindings\s*:\s*true\b/.test(block),
            programmatic: /when\s*:\s*"false"/.test(block),
          });
        }
      }
    }
  };
  walk(dir);
  return out;
}

function scanPluginManifests() {
  const out = { present: false, repos: [] };
  if (!existsSync(PLUGINS_DIR)) return out;
  out.present = true;
  for (const name of readdirSync(PLUGINS_DIR)) {
    const pj = join(PLUGINS_DIR, name, "plugin.json");
    if (!existsSync(pj)) continue;
    let manifest;
    try {
      manifest = JSON.parse(readFileSync(pj, "utf8"));
    } catch {
      out.repos.push({ repo: name, error: "plugin.json 非严格 JSON（JSONC？）——跳过，人工核" });
      continue;
    }
    const cmds = manifest.contributes?.commands ?? [];
    out.repos.push({
      repo: name,
      pluginId: manifest.pluginId,
      total: cmds.length,
      missingCategory: cmds.filter((c) => !c.category).map((c) => c.id),
      hidden: cmds.filter((c) => c.hiddenInKeybindings).map((c) => c.id),
    });
  }
  return out;
}

const relative8 = (p) => p.slice(ROOT.length + 1).replaceAll("\\", "/");

function report(shell, plugins) {
  const noCat = shell.filter((c) => !c.category);
  const hidden = shell.filter((c) => c.hidden);
  const progNoHidden = shell.filter((c) => c.programmatic && !c.hidden);
  const lines = [];
  lines.push(`壳命令注册块：${shell.length} 条`);
  lines.push(`  缺 category：${noCat.length}${noCat.length ? " —— " + noCat.map((c) => `${c.id}(${c.file})`).join(" · ") : ""}`);
  lines.push(`  hiddenInKeybindings：${hidden.length}${hidden.length ? " —— " + hidden.map((c) => c.id).join(" · ") : ""}`);
  lines.push(`  when:"false" 程序性命令未标 hidden：${progNoHidden.length}${progNoHidden.length ? " —— " + progNoHidden.map((c) => c.id).join(" · ") : " ✓"}`);
  if (plugins.present) {
    for (const r of plugins.repos) {
      if (r.error) {
        lines.push(`[插件 ${r.repo}] ⚠️ ${r.error}`);
        continue;
      }
      lines.push(`[插件 ${r.repo}（${r.pluginId}）] 命令 ${r.total} · 缺 category ${r.missingCategory.length}${r.missingCategory.length ? " —— " + r.missingCategory.join(" · ") : " ✓"} · hidden ${r.hidden.length}${r.hidden.length ? " —— " + r.hidden.join(" · ") : ""}`);
    }
  } else {
    lines.push(`[插件容器] 不在场（${PLUGINS_DIR}）——只盘壳（--offline 同此口径，明示降级）`);
  }
  return lines.join("\n");
}

function selfTest() {
  const fixture = `registerCommand(APP_PLUGIN_ID, {
    id: "demo.alpha",
    title: "Alpha",
    description: "x",
    when: "false",
    handler: async () => {},
  });
  registerCommand(APP_PLUGIN_ID, {
    id: "demo.beta",
    title: "Beta",
    category: "分组",
    params: [{ name: "n", type: "object", required: true, description: "{ a: 1 }" }],
    handler: async () => {},
  });
  registerShellLocalCommand("demo.gamma", { title: "G", hiddenInKeybindings: true });`;
  const args = extractCall(fixture, fixture.indexOf("registerCommand("));
  const block = extractObject(args);
  const ok =
    FIELD(block, "id") === "demo.alpha" &&
    /when\s*:\s*"false"/.test(block) &&
    !/\bhiddenInKeybindings\b/.test(block) &&
    FIELD(block, "category") === undefined;
  const args2 = extractCall(fixture, fixture.indexOf("registerCommand(", fixture.indexOf("demo.alpha") + 40));
  const block2 = extractObject(args2);
  const ok2 = FIELD(block2, "id") === "demo.beta" && FIELD(block2, "category") === "分组"
    && FIELD(block2, "params") !== undefined && block2.includes("{ a: 1 }");
  const args3 = extractCall(fixture, fixture.indexOf("registerShellLocalCommand("));
  const ok3 = args3 !== null && args3.includes("hiddenInKeybindings: true") && args3.includes("demo.gamma");
  if (!ok || !ok2 || !ok3) {
    console.error("self-test 红：提取器断言失败", { ok, ok2, ok3 });
    process.exit(1);
  }
  console.log("self-test 绿：括号平衡提取 / 字段判读 / 嵌套对象容忍 / 壳本地注册形态 全过");
}

const argv = process.argv.slice(2);
if (argv.includes("--self-test")) {
  selfTest();
  process.exit(0);
}
const shell = scanShellCommands();
const plugins = argv.includes("--offline") ? { present: false, repos: [] } : scanPluginManifests();
const text = report(shell, plugins);
if (argv.includes("--json")) {
  console.log(JSON.stringify({ shell, plugins }, null, 2));
} else {
  console.log(text);
}
