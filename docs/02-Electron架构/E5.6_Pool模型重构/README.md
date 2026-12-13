# E5.6 — Pool 模型重构（双 Pool，已废弃）

> 2026-08-09 启动；**冻结在 317/644 子任务（51%）**。2026-08-12 架构切换至极简 Pool，剩余任务改号迁入 E5.7。
>
> **这个阶段已经结束**：被 E5.7 继承的机制与仍活教训见 **[99-收口](99-收口.md)**；逐 Phase 设计/清单已移入 [_archive/E5.6](../_archive/E5.6/)。
>
> 🔴 双 SidebarPool/MainPool、OverlayWindow、跨 Pool IPC 都**不要照搬**；现行架构见 E5.7。

## 现在该读什么

| 你要做什么 | 读这个 |
|---|---|
| 快速知道 E5.6 为什么冻结、E5.7 继承了什么 | [99-收口](99-收口.md) |
| 看当时双 Pool 的设计/执行/审计 | [_archive/E5.6](../_archive/E5.6/) |
| 看今天真实的 Pool / 壳结构 | [E5.7 极简 Pool](../E5.7_极简Pool/README.md) |
| 查浮层裁剪/Monaco 单例/keep-alive 问题 | [docs/00-问题索引](../../00-问题索引.md) |

> **← 上一阶段：** [E5.5 多 WebView 恢复](../E5.5_多WebView恢复/README.md)
> **→ 下一阶段：** [E5.7 极简 Pool](../E5.7_极简Pool/README.md)
