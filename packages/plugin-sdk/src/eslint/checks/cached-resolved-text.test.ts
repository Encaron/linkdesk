/**
 * T3-5 腿单测——**已解析文本随语言变更重取**（2026-11-30）。
 * 覆盖：读 getCommands 且无语言订阅 ⇒ WARN；有 useHostLanguage/languageChanged/onDidChangeConfiguration/app.language ⇒ 不报；
 * 读 pluginManager.list 同判；豁免注释生效；测试夹具不扫。
 */
import { describe, expect, it } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runCachedResolvedTextCheck } from "./cached-resolved-text.js";

function withPlugin(files: Record<string, string>, fn: (root: string) => void): void {
  const base = mkdtempSync(join(tmpdir(), "cached-resolved-"));
  writeFileSync(join(base, "plugin.json"), JSON.stringify({ pluginId: "demo-plugin", name: "夹具", version: "1.0.0" }), "utf8");
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(join(base, rel, ".."), { recursive: true });
    writeFileSync(join(base, rel), text, "utf8");
  }
  try {
    fn(base);
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
}

describe("T3-5 no-cached-resolved-text", () => {
  it("getCommands 无语言订阅 ⇒ WARN", () => {
    withPlugin({ "src/views/a.ts": `export const f = async (lk) => (await lk.commands.getCommands());` }, (root) => {
      const r = runCachedResolvedTextCheck(root);
      expect(r.violations).toHaveLength(1);
      expect(r.violations[0].message).toContain("语言变更订阅");
    });
  });

  it("有 useHostLanguage / languageChanged / onDidChangeConfiguration / app.language ⇒ 不报", () => {
    const variants = [
      `import { useHostLanguage } from "@linkdesk/ui"; const v = useHostLanguage(); lk.commands.getCommands();`,
      `i18n.on("languageChanged", () => {}); lk.commands.getCommands();`,
      `lk.configuration.onDidChangeConfiguration(() => {}); lk.commands.getCommands();`,
      `const k = "app.language"; lk.commands.getCommands();`,
    ];
    for (const src of variants) {
      withPlugin({ "src/views/a.ts": src }, (root) => {
        expect(runCachedResolvedTextCheck(root).violations).toHaveLength(0);
      });
    }
  });

  it("pluginManager.list 同判；豁免注释生效", () => {
    withPlugin({ "src/views/a.ts": `const l = window.linkdesk.pluginManager.list();` }, (root) => {
      expect(runCachedResolvedTextCheck(root).violations).toHaveLength(1);
    });
    withPlugin(
      {
        "src/views/a.ts": `// eslint-disable-next-line linkdesk/no-cached-resolved-text -- 一次性快照，页面重挂即刷新\nconst l = window.linkdesk.pluginManager.list();`,
      },
      (root) => {
        expect(runCachedResolvedTextCheck(root).violations).toHaveLength(0);
      },
    );
  });
});
