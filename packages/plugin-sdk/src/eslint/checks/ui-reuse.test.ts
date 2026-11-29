/**
 * check 腿（双判据）——**归一化组件复用**（T3-3，2026-11-30）单测。
 *
 * 覆盖：判据① 自造导航红（非 /shared/ 文件渲染 nav-item/label/count）· /shared/ 渲染件不红 ·
 * 豁免注释生效 · 判据② 裸 input/select/textarea 红、大写组件不红 · 测试夹具不扫 · 行号准。
 *
 * 🔴 锚（跨包同源，照 no-native-title 锚⑪ 形态）——见 ui-reuse.ts 文件头①–④；
 *    消费仓（settings）侧的锚测试随 SDK 发布后补挂（先例 no-native-title 锚⑪ 两边互证）。
 */
import { describe, expect, it } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { findUiReuseSites, runNoDuplicateNavCheck, runRawFormControlCheck } from "./ui-reuse.js";

function withPlugin(files: Record<string, string>, fn: (root: string) => void): void {
  const base = mkdtempSync(join(tmpdir(), "ui-reuse-"));
  writeFileSync(
    join(base, "plugin.json"),
    JSON.stringify({ pluginId: "demo-plugin", name: "夹具", version: "1.0.0" }, null, 2),
    "utf8",
  );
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

const NAV_ROW = `<div className="settings-nav-item active"><span className="settings-nav-label">x</span></div>`;

describe("判据① no-duplicate-nav（导航渲染单一实现）", () => {
  it("非 /shared/ 文件渲染 nav-item/label/count = 红，行号准", () => {
    withPlugin({ "src/views/foo.tsx": `export const A = () => ${NAV_ROW};` }, (root) => {
      const r = runNoDuplicateNavCheck(root);
      expect(r.violations).toHaveLength(2); // 行内两层都带 nav 片段（外层 item ＋ 内层 label）＝各报一次
      expect(r.violations.every((v) => v.file.includes("foo.tsx"))).toBe(true);
      expect(r.violations.every((v) => v.message.includes("自造导航"))).toBe(true);
    });
  });

  it("/shared/ 渲染件同款标记 = 不红（唯一合法居所）", () => {
    withPlugin({ "src/views/shared/SettingsNavList.tsx": `export const A = () => ${NAV_ROW};` }, (root) => {
      expect(runNoDuplicateNavCheck(root).violations).toHaveLength(0);
    });
  });

  it("豁免注释生效（含理由）", () => {
    const tsx = `// eslint-disable-next-line linkdesk/no-duplicate-nav -- 遗留过渡
export const A = () => <div className="settings-nav-item">x</div>;`;
    withPlugin({ "src/views/foo.tsx": tsx }, (root) => {
      expect(runNoDuplicateNavCheck(root).violations).toHaveLength(0);
    });
  });

  it("普通组件类名（无 nav 片段）不误伤；settings-nav-icon 不在判据内", () => {
    const tsx = `export const A = () => <div className="settings-nav-icon card">x</div>;`;
    withPlugin({ "src/views/foo.tsx": tsx }, (root) => {
      expect(runNoDuplicateNavCheck(root).violations).toHaveLength(0);
    });
  });
});

describe("判据② no-raw-form-control（view 层裸表单控件）", () => {
  it("小写 input/select/textarea 红；大写组件（InlineInput/SelectBox）不红", () => {
    const tsx = [
      "export const A = () => <input value={x} />;",
      "export const B = () => <select>{o}</select>;",
      "export const C = () => <textarea rows={3} />;",
      "export const D = () => <InlineInput value={x} />;",
      "export const E = () => <SelectBox value={x} options={[]} />;",
    ].join("\n");
    withPlugin({ "src/views/foo.tsx": tsx }, (root) => {
      const r = runRawFormControlCheck(root);
      expect(r.violations).toHaveLength(3);
      expect(r.sites.map((s) => s.tag).sort()).toEqual(["input", "select", "textarea"].sort());
    });
  });

  it("豁免注释生效", () => {
    const tsx = `export const A = () => (
  // eslint-disable-next-line linkdesk/no-raw-form-control -- 宿主判据 T-B：裸 string 设置项由宿主 ldk-input 供给，⛔ 不为此另造一件
  <input className="ldk-input" />
);`;
    withPlugin({ "src/views/foo.tsx": tsx }, (root) => {
      expect(runRawFormControlCheck(root).violations).toHaveLength(0);
    });
  });
});

describe("通用口径", () => {
  it("测试夹具不扫（与其余腿同口径）", () => {
    withPlugin({ "src/__tests__/nav.test.tsx": `export const A = () => <input />;` }, (root) => {
      expect(runRawFormControlCheck(root).violations).toHaveLength(0);
    });
  });

  it("跨行标签行号准（开标签行）", () => {
    const tsx = ["export const A = () => (", "  <div>", `    <input value={x} />`, "  </div>", ");"].join("\n");
    withPlugin({ "src/views/foo.tsx": tsx }, (root) => {
      expect(runRawFormControlCheck(root).sites[0]?.line).toBe(3);
    });
  });
});
