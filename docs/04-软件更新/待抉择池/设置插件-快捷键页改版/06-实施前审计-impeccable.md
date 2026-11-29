# 06 实施前审计——impeccable audit（P-1，2026-11-30）

> **对象**：第 4 版可操作骨架（mockups/01-…html）——即将照它重写 settings 仓 `KeybindingSettingsView`。
> **模式**：Operate（工具/设置面——扫读性、一致性、原生预期 > 表现欲）。
> **纪律**：audit-first 出报告再动码；本档只判读不改产品码；detector 机械发现已逐条人工核实（含误报标注）。
> **机器检测**：`impeccable detect --json` 3 warning——1 真（对比度）＋2 chrome 级误报（见 §三）。

## §一 健康分

| # | 维度 | 分 | 关键发现 |
|---|------|:--:|------|
| 1 | Accessibility | **2** | 行编辑无双击以外的键盘入口；表格无语义（div grid 无 role）；排序表头无 `aria-sort`；菜单无 Esc 关闭；录制/编辑态无 live region |
| 2 | Performance | **3** | 冲突表每行重算（O(n²)）——实现须 useMemo；无虚拟滚动＝已拍板暂缓项 |
| 3 | Theming | **4** | 全 token 零硬编码（一处 mockup 占位 hex 属示意）；冲突计数徽标白字对 `--error` 3.7:1 不达 AA |
| 4 | Responsive | **2** | **窄面板形态未覆盖**——设置页两栖（tab／悬浮面板），悬浮面板宽度下 210px 侧栏＋表格必溢出；须走 `@container`（容器查询，⛔ `@media`——硬约束：插件视图按容器） |
| 5 | Implementation Integrity | **4** | 骨架镜像真值（命令 id/分组名/when 实值）；detector 发现核实后 1 真 2 误报 |
| **合计** | | **15/20 Good** | 弱维（A11y/Responsive）在 T1 实施中一并修，不另立打磨轮 |

## §二 逐条发现（按严重度）

**[P1] 行编辑缺键盘入口**
位置：行 `ondblclick` 是唯一编辑入口。影响：键盘用户无法改绑（WCAG 2.1.1）。修法：行获焦后 `Enter` 进入编辑态（与双击同一条路——既有 `settings.editKeybinding` 命令通道已在）；实现时行容器 `tabindex="0"`＋`role="button"` 语义或改语义表格行。→ T1-4/T1-9 实施吸收。

**[P1] 表格语义与排序可达性**
位置：四列 div grid 无 `role="table|row|columnheader|gridcell"`；列头点击排序无 `aria-sort`。影响：读屏用户拿到的是扁平 div 流。修法：语义表格（或 grid role 三件套）＋表头 `aria-sort="ascending|descending|none"`＋`<button>` 包表头。→ T1-3 实施吸收。

**[P1] 窄面板形态（悬浮面板）**
位置：210px 侧栏＋minmax(240px,1.5fr) 表格在悬浮面板宽度（可缩至 ~420px）下溢出。影响：悬浮面板形态下页面横向溢出不可用。修法：`.ldk-tab-content` 是容器——布局全走 `@container`：窄容器侧栏折叠为顶部横滚分类条（chips）或收成下拉；表格隐藏 when 列（窄域）；⛔ `@media`。→ T1-2 实施吸收＋mockup 未覆盖此形态（已知缺口，实机验收 V1 增窄面板一项）。

**[P1] 冲突计数徽标对比度**
位置：`.chip .n` 白字 `--error` 底 3.7:1（detector 实测）。影响：WCAG 1.4.3 不达。修法：改「error 描边＋error 文字＋透明底」或文字换 `--text-on-accent` 加深底——实现时取壳既有徽标对（如孤儿段样式）同款。→ T1-4。

**[P2] Esc 层级不全**
现状：录制态/编辑态 Esc 有处理；**齿轮菜单开着时 Esc 不关**（只有外点关闭）。修法：菜单挂 keydown Esc→close（VS Code 同款）；同时菜单项本就应可 Tab/Enter（共享 ContextMenu 已带——实现走共享件即免修）。→ T1-2（齿轮菜单走既有共享 ContextMenu）。

**[P2] 录制/编辑态反馈无 live region**
位置：编辑提示「Enter 确认 · Esc 取消」、录制捕获回执全靠视觉。影响：读屏用户不知捕获了什么。修法：状态区 `aria-live="polite"`。→ T1-5/T1-9。

**[P2] 冲突表 O(n²)**
位置：mockup `KG()` 每行重算（badge 调用）。修法：实现层 `useMemo`（依赖 bindings/conflicts 一次算好）；真实数据 200+ 命令下不做即卡。→ T1-1。

**[P2] 孤儿「清除全部」无确认**
影响：一键清空不可逆（绑定文件写盘）。修法：复用既有 `dialog.confirm`（settings.keybinding.clear 已有同款确认文案先例）。→ T1-6。

**[P3] 聚焦样式未显式**
mockup 未定义 `:focus-visible`——依赖浏览器默认。实现时对齐壳 focus token（accent 描边），禁裸 outline 移除。→ 实施纪律。

**[P3] 行内双击选中文本与编辑态竞争**
修法：命令 id 列 `user-select:text` 保留复制能力，其余行区域 `user-select:none`＋双击进编辑。→ T1-4 实施细节。

**[P3] 切换身份时编辑态悬挂**
mockup 切 nav 不清 `editingId`（行被过滤后编辑态悬空）。修法：owner 切换重置编辑态。→ T1-2。

**[P3] when 空态说明**
when 列横线的含义（未设条件＝全局生效）在页内无解释——T1-10 已含，实施照做。

## §三 detector 发现判读（含误报）

| 发现 | 判读 |
|------|------|
| 冲突徽标白字/`--error` 3.7:1 | **真**——§二 P1 修 |
| stage/titlebar/main「children flush 无内衬」 | **误报**——titlebar 30px/icon-bar 42px/tabbar 35px/statusbar 22px 是壳实测尺寸的保真复刻（html-blueprint §五），内衬值＝壳现值，不是缺陷 |
| "LD" 9px logo 字号 | **误报**——实壳 logo 是图标本体（`getAssetPath` 资产），mockup 用字符占位 |

## §四 正面发现（实施时保持）

- 色彩全 token、`color-mix` 合成冲突底色——照搬即可（真页现值 error 8% 已是同法）。
- mono/sans 字族分工与 xs/sm/md 字号梯度＝真页现值——实施零迁移成本。
- 编辑/录制/菜单三态互斥的 Esc 语义已成立——只补菜单一态。
- 数据契约（owner/hiddenInKeybindings/activation/params）全部来自壳真值，UI 无自造字段——归一化死命令达标。

## §五 实施吸收表（audit → T1 对账）

| 发现 | 吸收进 | 验收锚 |
|------|------|------|
| 键盘编辑入口 / aria-sort / 语义表格 / focus-visible | T1-3·T1-4 | V1/V2 |
| `@container` 窄面板形态 | T1-2 | **V1 增窄面板项**（悬浮面板实机） |
| 冲突徽标对比度 | T1-4 | V2 |
| 共享 ContextMenu（Esc/键盘自带） | T1-2 | V2 |
| 冲突表 useMemo / 编辑态重置 / 行选区 / 孤儿确认 / live region | T1-1·T1-5·T1-6 | V2/V3/V4 |
