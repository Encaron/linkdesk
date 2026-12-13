# E5.7 — 极简 Pool（现行架构，已收官）

> 2026-08-12 启动，93 主任务 / 16 Phase。**1 BrowserWindow + 1 WebContentsView**；从 E5.6 双 Pool 收敛而来。
> 插件代码零改动；安全靠 preload 沙箱，不靠进程数。
>
> **执行已收官**：现行结构/判据见 **[99-收口](99-收口.md)**；设计正本见 [01-极简Pool设计](01-极简Pool设计.md)；逐 Phase 执行清单/补丁/回归已移入 [_archive/E5.7](../_archive/E5.7/)。

## 现在该读什么

| 你要做什么 | 读这个 |
|---|---|
| 快速知道单 Pool 的结构与硬判据 | [99-收口](99-收口.md) |
| 看设计推导（为什么从双 Pool 收敛） | [01-极简Pool设计](01-极简Pool设计.md) |
| 看当时逐 Phase 执行/回归/补丁 | [_archive/E5.7](../_archive/E5.7/) |
| 写 Pool 代码（zones/shared/hooks） | 本文 + `architecture-canon` + `ui-canon` |
| 查浮层/keep-alive/池载荷/崩溃恢复 | [docs/00-问题索引](../../00-问题索引.md) |

## 现行结构一句话

`src/pool/` 一个 WebContentsView 装全部 UI：`zones/` 一 zone 一文件、零跨 zone import；`shared/` 跨 zone 共享；`hooks/` 池内交互；`views/` 壳级视图。壳想、池画；加新 zone = 三步，现有 zone 零改动。

> **← 上一阶段：** [E5.6 Pool 模型重构](../E5.6_Pool模型重构/README.md)
> **→ 下一阶段：** [插件生态与发布](../插件生态与发布/00-README.md)
