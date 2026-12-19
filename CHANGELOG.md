# Changelog

## v0.2.68（2026-12-19）

### feat

- 🧩 **插件「随包／重要／可更新」三事实分家**：旧 `core` 标记退役（硬切，无兼容别名）——随包＝出厂种子（lock `seed`，构建期事实）；重要＝`essential: true`（只表示「插件详情／已装列表不显示卸载按钮」，且只有随包件可声明）；可更新＝住所 `updatable`（唯一更新判据，另两者不参与）。插件市场「全部更新」不再跳过随包插件、也不再把它们谎报成「已是最新」。
- 🎛️ **键盘快捷键页的命令契约面增补**：`LinkDeskCommand` 增 `pluginId`（命令归属，getCommands DTO 早已携带、契约类型补写一致）与 `hiddenInKeybindings`（`true`＝不进键盘快捷键页——判据是元数据照 `userOnly` 先例，⛔ 不做 id 名单）；manifest `contributes.commands[].hiddenInKeybindings` 声明面（schema 四份拷贝同步：live/SDK/作者文档/zh），注册表条目、池注册 meta、loader 占位注册全链透传。
- 🙈 **6 条程序性／UI 内部命令标 `hiddenInKeybindings`**：`quickpick.show`、`app.aboutCopy`、`update.releaseNotesSelect/Retry/Refresh/DismissBanner`（均 `when:"false"` 程序性——绑键无意义）。
- 🏷️ `plugins.listCatalog / installFromCatalog / addSource` 补 `category: "插件"`（命令面板分组缺口清零）。
- 🎨 **品牌 logo 彩色显示**：壳声明共享图标 `app.brand`（单源 `public/assets/logo.svg`）；共享图标新增彩色渲染档 `render:image`——品牌 logo 不再被压成黑色色块。
- 🌐 **插件界面文字跟随软件语言**：共享 hook `useHostLanguage`（随 `@linkdesk/ui` 0.2.83 供货）——切换语言后插件即时刷新，无需重启；插件自建 i18n 实例同样生效（i18n ＋ 宿主 `app.language` 配置事件双通道）。壳本体补 25 条英文，跨仓翻译覆盖审计 0 缺译。
- 📦 **随包插件更新**：editor 1.0.31 → 1.0.34 · file-tree 1.0.41 → 1.0.44 · serial-monitor 1.0.46 → 1.0.47 · settings 1.0.56 → 1.0.62 · marketplace 1.4.38 → 1.4.43 · lang-defaults 1.0.85 → 1.0.86。

### fix

- 🔌 **打开串口不再扰动 DTR**（`hupcl:false`）：CH340 / DAPLink 这类带「一键下载／复位」电路的设备，不会再在端口打开的瞬间被意外复位。`setDtr` / `setRts` 值没变就不发控制线请求；变化时两线一起下发，不顺手清掉另一条线。
- 🗂️ **命令分类显示修正**：命令分类改由宿主边界解析（壳词典／插件命名空间各走各的来源）。
- 🛡️ **设备能力闸收紧**：属主未知的设备能力请求一律回 `ECAPABILITY`（判定单源 `capability.ts`）。

### docs

- 🧾 **对插件作者——命令声明检查加严**：manifest `activation` 改为必填（与 loader 单一真相）；`validate` 对缺 `returns` / `example` 报黄灯（软约束）；`check-command-contract` 转 `--strict`，官方仓缺口清零。manifest 旧 `core` 字段退役，改用 `essential`（仅随包件可声明；本地／目录安装声明 `essential:true` 会被拒装）。
- 🧰 **作者轴 npm 更新**：`@linkdesk/contracts` 0.1.63（`pluginId` / `hiddenInKeybindings` / `essential`；`PluginLocalInstallReason` 的 `core-forbidden` 改名 `essential-forbidden`）；`@linkdesk/plugin-sdk` 0.1.127（归一化组件复用门禁两腿：`no-duplicate-nav` 导航单一实现、`no-raw-form-control` view 层裸表单控件；`no-cached-resolved-text` 腿；两 id 注册哑规则——`disable` 不报 not-found）；`@linkdesk/ui` 0.2.83（`useHostLanguage`、彩色 `PluginIcon`）；`@linkdesk/plugin-docs` 0.1.112（组件速查补 `useHostLanguage`、schema 同步）。
- 📏 新增只报不拦的 audit：`npm run audit:keybinding-surface`（快捷键页消费面盘点——壳缺 category／hidden 清单／官方插件容器缺口对账，容器不在场明示降级；`--self-test` 负控真跑）。

## v0.2.67（2026-11-25）

### feat

- 📣 **插件间事件契约（Block 3b）**：插件根字段 `events.publishes/subscribes` 声明式发布/订阅；宿主总线鉴权（未声明 ⇒ `EEVENTUNDECLARED`）、`recipients/dropped` 回执、fire-and-forget；`describe.events` 可发现、`log` 有 `event.publish` 审计。夹具 `event-source`/`event-sink`（⛔ 不随壳发货），`doctor --profile event-pipeline` 真验「AI 不参与搬运」。

### feat

- 🔁 **状态命令约定（T-B · 宿主机制）**：写命令在 manifest `params[]` 声明 `idempotencyKey` 后，**同一键重试由宿主回放首次成功结果**（`replayed:true`，⛔ 不重复执行；失败不缓存，改参数重试仍真跑；未声明 ⇒ 行为不变）。幂等窗口与 `opStatus` 同纪律（memory-only · TTL 10 分钟 · 上限 500 · 惰性清扫）。
- 🧾 **错误 `details` 端到端**：结构化错误的细节字段（如 `ECONFLICT` 的 `stateVersion`）从池侧一路透传到 `BridgeError`、CLI `--json` 与 MCP 工具正文——AI 能按当前版本自纠，⛔ 从中文猜。
- 🩺 **doctor ＋3 条断言**：`a-state-keys`（实收回执键 ⊆ 声明 `returns`）、`a-idempotent`（同键回放 / 异键真执行负控）、`a-conflict`（`ECONFLICT` 必须带 `details.stateVersion`）；新增 `--profile state-probe` 纯软件状态样本。

### feat

- 🔌 **设备会话共享契约（Block 3a）**：新增宿主 `DeviceSessionRegistry`（属主唯一 / 幂等释放 / 僵尸摘账 / `recover` 自愈）与 `transport` 接口；serial 收编为第一个 transport（行为与 1.0.46 对齐），新增 `device:acquire/release/getState/recover` IPC 与 `linkdesk.device.*`；`tcp` 作为第二 transport 用于验收；夹具 `dev-fixtures/device-probe`（⛔ 不随壳发货）。`doctor --profile device-probe` 新增 `a-device-truth` / `a-device-owner`。
- 🧩 **单参命令也认具名对象**：`expandNamedArgs` 由 arity≥2 放宽到 ≥1（实测 `{sessionId}` 被当普通对象 ⇒ EBADARGS）。

### fix

- 🚫 **T3 开闸：命令声明 `risk`/`activation` 必填**：loader 对缺声明/非法值的命令**拒绝注册**并响亮报错（⛔ 兜底 R2 装成正常命令）；`audit:plugin-commands` 对官方仓缺口从黄转红（exit 1），`.release-mp-1.3.0` 冻结暂存副本排除。
- ⏳ **原生确认框不再被读成「还在跑」**：`filesystem-guard` 对工作区外写入弹的是主进程 MessageBox，此前不进相位表——AI 超时回读只得 `EPENDING`（会误判重试，动作其实没执行）。现 guard 在弹框期间登记 `nativeAsk`，`ping` 的 `inFlight` 增 `ask-user` 事实 ⇒ 客户端回 `EASKPENDING`（「正等人点头」）。
- 🎯 **`a-view-code` 转严**：只认 `EVIEWREQUIRED`；`ENOTACTIVE`（入口没认领）从此是红——两者不可混读。
- 🧾 **错误 `hint` 真的到客户端了**：主进程应答此前只序列化 `code/message/details`，插件给的「下一步」在出网点被丢掉（CLI/MCP 只能靠本地码表猜）。现服务端 `hint` 原样透传并优先于本地兜底——`ENOVIEW` 这类插件语义码因此自带可执行下一步。

### docs

- 立项三条：设备会话共享契约 / 插件间事件契约 / 状态命令约定（各一页，含证据与验收）。
- `13-状态命令约定` 补 A 侧落地现状与 B/C 分工。

### test

- 新增 `dev-fixtures/state-probe` 验证插件（读快照 / 写后置状态 / 幂等键 / 版本冲突；⛔ 不随壳发货）＋ 重放表/doctor/客户端 details 单测。
- `doctor --profile file-tree` 接 file-tree 1.0.38：`a-state-keys` 由 skip 转严（refresh 实收键 ⊆ 声明）、`a-conflict` 用 `rename` 陈旧版本真验；`state-probe` 继续做幂等负控样本。

## v0.2.66（2026-11-25）

### fix

- 🧯 **串口句柄回收（拔插不再撒谎）**：`serial-service` 的 `closePort` 先摘账再判 `isOpen`（幂等释放）；`openPort` 把「Map 有但句柄已死」视为僵尸先摘账再开（⛔ 误报“已被打开”）；读口 `error`（拔线）主动摘账并关闭句柄 ⇒ 插回后可 `reopen` 恢复，无需重启。配套 `receiveStatus.ports` 口径 = 有接收记录的端口 ∪ 已打开端口，逐项如实标 `open/devicePresent`。
- 🔇 **AI 失败不再打扰用户**：AI 桥（strict）发起且带机读 `code` 的业务失败只写 console 与账本、不弹用户通知；UI 操作与无码意外照旧弹。
- 🧯 **S4 作用域根修（0.2.65 回归）**：`activation` 的作用域判定改由「模块求值期」决定——插件**视图模块导入时顺带求值 entry** 的注册也按 `entry` 记（此前会被记成 `view:<实例>`，视图一关整批摘掉，真实实例上 serial 28 条全 view、连只读 `listPorts` 都回 `EVIEWREQUIRED`）。另：manifest 声明 `entry` 的命令**不再被运行期降级**为 view（只记诊断）；声明面命令集合的空集竞态修复（池 preload 早于壳注册时不再永久空 ⇒ 视图卸载提升机制恢复生效）。
- 📊 **describe 契约补齐**：`filter` 出现未知键时回 **`EBADFILTER`**（此前静默返回全量，AI 会误以为筛过）；`askFirst` 改为**按当前档位实算**（`full` 档为空、`auto` 只列 R3、`ask` 列 R1–R3），并纳入插件声明的 R3（此前 14 条 R3 只列 5 条）。
- 🩺 **doctor**：`a-view-code` 增加前置检查（插件的视图本就在场时 `skip`，不再误红）；接受 `--blind` 别名（与 05 文档/旧教程写法对齐）。

## v0.2.65（2026-11-25）

### feat

- 🧭 **AI 门外契约面补齐（S7 / S4 / S6 / S3b / S2）**：命令风险改为「插件命令只认声明、未声明兜底 R2」并输出 `riskSource`；命令可达性按注册上下文自动判定 `activation`（entry/view），无视图调用回 `EVIEWREQUIRED`/`ENOTACTIVE`/`EUNKNOWNCOMMAND`；长任务在 `registerCommand` meta 声明 `async:true`，壳自动包 op（exec 回 `{pending,opId}`、`opStatus` 查四态、过期 `EOPEXPIRED`、`log` 增 `op.completed`）；`describe` 输出 `returns`/`example`/`activation`/`risk`/`riskSource` 与顶层 `apiVersion`，并支持 `filter`/`limit`/`cursor`（缺省全量）。
- 🛠️ **作者面连锁**：`@linkdesk/plugin-sdk` 新增 `runtime` 子路径（`pluginError`/`decodeBytes`/`SERIAL_CODINGS`）与 `AsyncCommandMeta` 类型；新增 `check-error-envelope` 门禁（裸 `throw new Error` 黄灯、自造壳保留码红点，保留码源 = contracts `SHELL_ERROR_CODES`）；脚手架模板四件套 ＋ entry/view/longTask 三形示例，`minAppVersion` 模板地板 0.2.65（`meta.async`）。
- 📚 **文档**：作者文档 21/02/03/04 中英双树刷新（四件套、risk 语义、activation、async 形态地板）；AI 手册 01/02/03/07 刷新（activation、三码＋`EOPEXPIRED`、async/opStatus、`describe` 筛选分页）。

### fix

- 🧯 **风险兜底与语义**：未声明 `risk` 不再落 R1（改 R2，保守问一声）；R3 补物理复位/持续发送/中断连接语义；壳内建表不再覆盖插件声明（S7 真相源收敛）。T3 的 loader 硬拒绝暂缓，缺失声明仍按 R2 判。
- 🧩 **错误信封**：插件业务错误统一走 SDK `pluginError`（`code` 必填非空、`E` 前缀仅建议），壳/CLI 原样透传 `code`，裸 Error ⇒ `EUNKNOWN`。

## v0.2.64（2026-11-24）

> **本次一并发布 v0.2.61–v0.2.64（自 v0.2.60 起累积）**：主题极性归一化 Phase 1/3（0.2.61）；降级脸家族 `ldk-fallback`（0.2.62）；插件安装/更新确认收归壳 P1（0.2.63）；AI 权限档位返工 v4 ＋ 加载期兼容门 ＋ 翻译修复（0.2.64）。

### feat

- 🛡️ **AI 权限档位返工 v4**：设置分节收成四行（权限档位 / 操作清单 / 敏感能力 / 接入凭据），删除四个重复入口；操作清单与敏感能力为两个独立弹窗（无页签、24px 内边距、标准实心按钮、四列表格）；档位块三行（四段控件 / 说明或告警 / 能力摘要）。
  - 文案响应式：`aiPolicy.getState` 只返 i18n key，共享件用注入的 `translate` 渲染——语言切换即时生效；状态栏徽标改 `useTranslation`。
  - 判定可读性：允许/询问/不允许改实心 chip + 掏空字，极端壁纸下仍可读；能力条去掉外圈底。
  - 回执：完全访问只留一条 6s 轻提示（无动作）；「恢复默认」在设置页告警行内。
  - 同步：设置行订阅 `aiPolicy.onChange`，外部改档即时刷新。

### fix

- 🔒 **加载期兼容门**：插件 `minAppVersion` 高于当前壳 ⇒ 不执行入口（记录「需要 LinkDesk X+」并跳过），堵住旧壳加载新插件导致整块 UI 白屏；设置插件最低壳版本修正为 0.2.63。
- ✂️ **文案去内部编号与符号**：op help 去掉 `AI#`/`M1`/禁用符号；新增 `audit-emoji` 门禁（UI 文案零 emoji，挂 `npm run check`）。
- 🌐 **翻译补齐**：lang-defaults 1.0.77（25 条），官方目录已收录、出厂种子已追新。

## v0.2.63（2026-11-24）

### feat

- 🛡️ **插件安装/更新确认收归壳（P1 · 壳托管确认）**：新增功能域 `src/core/services/plugins/install/`（门面 `index.ts` ＋ `types/policy/token/ledger/trust/batch/confirm-service/renderer` 八件）——`plugins.requestInstall / requestUpdateBatch / previewUpdatePlan / getUpdatePolicy / setUpdatePolicy / listSourceTrust / trustSource / untrustSource` 八方法进契约（`linkdesk-api/install.ts`，契约体积门禁拆域）。
  - **D2 一次性令牌**：远程来源的旧链 `pluginManager.install/update` 在 IPC 分发层**一律拒**（`no-token`）——旧链入参装不下 `version+sha256` 绑定，能验的只有「有没有票」= 假门禁；本地路径安装（文件夹 / `.linkdesk-plugin`）放行（用户手势）。令牌只在壳内流转（确认 → 签发 → 执行端口核销），⛔ 过 IPC、⛔ 进契约。
  - **确认策略矩阵**（`policy.ts` 纯函数 ＋ 19 例单测逐行对照 spec §四）：首装/重装恒问；同版本与未放行降级直接拒；来源/仓库/发布者变更恒问（两条开关不豁免）；官方同源看 `silentOfficial`、第三方同源看 `silentTrustedSources ∧ 该来源已信任`——两条开关**正交**，官方 fixed 信任不参与免问判定。
  - **批量**：`batch.ts` 一张汇总计划（只列 ask、silent 摘要、按来源分组、ask 组在前）；`updateAll` 确认 = ask＋silent 全入队，取消 = 0 个；20+ 条滚动不截断（10 例单测）。
  - **来源身份账本** `plugin-source-ledger.json`（userData 根，被落点规范 §二 A#1 覆盖，不新增落点）：记 `sourceUrl/repo/publisher/version/sha256`，与 `installed-plugins.json`（谁装了）两个事实两个 owner。
  - **HTTPS-only**：远程 `http://` 在壳边界直接拒（本地路径不在此门）。
- 🎨 **确认卡 UI（D8 渲染槽）**：`@linkdesk/ui` 新增 `PluginInstallConfirm` / `PluginUpdateBatchSummary`（哑渲染 VM，零 i18n 零 IPC）＋ `buildViewModel`（纯函数，18 例单测＝原型逐屏对照的机器版）；池内默认渲染器 `src/pool/shared/plugin-install-confirm/`；`DialogHost` 富内容槽新增 **`hostView`** 一支（宿主内置视图直挂，不吃插件寻址）——第三方整套替换 = 换壳推哪个 viewId，判定/令牌/队列仍在壳。
- ⚙️ **设置声明完整**（`src/App/config/pluginUpdate.ts`）：「通用」组「更新」节后新增「插件更新」节，三键全声明——`silentOfficial`（默认开）/ `silentTrustedSources`（默认关）/ `trustedSources`（`stringList`）。⛔ 不新增 `hostSlot` 依赖（settings 本轮不动）。
- 🔧 **两条机械门禁**（P1 D9）：`check-feature-folder`（功能域必须「同名夹 + index.ts 门面」，根级平铺按基线冻结、只许删行）＋ `audit-duplicate-facts`（`pickIdentityArt`/`sourceLabel` 唯一归属、`authorLabel`/`repoHomeUrl` 壳内零定义）——两腿各 7 例自测，均已挂 `npm run check`。

### fix

- 🧭 **语义归属归一化（设置/串口/文件树/市场）**：把「插件持有宿主语义」的四仓 15 条逐项迁回壳——
  - 壳新增 **`hostAssets`** 域（`appearance/defaults.ts` 为起始目录/过滤器唯一源）＋ `appearance.pickImage({domain,target})`（选图＋入库一步，IPC/池面/命令三面同源）；`importImage/revealStorage` 同笔迁入该域，旧通道名不变。
  - 壳新增 **`storage.getFilePath(key)`**（池面半边；文件名映射唯一源 = `storageFilename`，主进程/渲染侧共用）与 **`dialog.save`**（只选落盘路径，串口导出改调）；**`workspace.getRecentFolders()` ＋ `onDidChangeRecentFolders`**（宿主属主投影——文件树不再跨属主读 `pluginState("app",…)`）；**`pluginAssets.getUrl`**（`linkdesk://` 形状唯一实现，市场不再自拼）。
  - 配置 schema 新增 **`assetDomain / pickTarget / descriptionWhen / sourceActiveWhen / sourceFollowValue`** 声明字段——两背景的域/落点、主题配色的条件说明、来源徽标派生全部改读声明（设置插件零 `app.*` 键特判）。
  - 设置插件（工作树）：选图改调 `appearance.pickImage`、`settings.json` 路径改调 `storage.getFilePath`、分组过滤/条件说明/徽标改声明驱动；串口改 `path.join` ＋ 宿主保存对话框；文件树路径工具改壳 `path.*`（`hostPath.ts` 单向转入口）、行高只吃 `--ui-scale` token。

- 🧱 **K1–K10 插件宿主知识门禁 ＋ 可替换性夹具**：新增 `check-plugin-host-knowledge`（官方 error/第三方 warn、豁免账本带到期日、自测 14 例；已挂 `npm run check`）；新增 `scripts/contract/minimal-settings-ui/` 最小第三方设置 UI 夹具与 `npm run test:replaceability`（首版半自动预检＋R1–R7 场景清单，⛔ 不进 check）。

- 🔧 **收尾机械接线**：`ui-surface / npm-author-surface / knip / ui-hint 账本 / host-reserved` 重新生成；安装确认与权限档位的原生 `title` 改 `data-hint`、间距归 4px 刻度、kit schema 与 SDK 同步。

### fix

- 🧹 **作者显示名归一**（市场侧）：`authorLabel` 原有三份（`catalogText.ts` / `installConfirmPayload.ts` / `storeRead.ts` 私有副本）⇒ 收敛为 `catalogText` 唯一实现，另两处改 import。

## v0.2.62（2026-11-24）

### feat

- 🧯 **降级脸家族 `ldk-fallback`**（错误态与降级脸-UI化）：把「插件不可用 / 视图崩溃 / 空态」从裸文本与 28 行 inline style 收敛成一张脸——三变体（`crash` 图标点 `--error` / `missing` 中性 / `empty` 中性）× 两尺度（`full` 主区 / `panel` 侧栏 section）。落到 `src/pool/shared/fallback/`（`FallbackFace.tsx` ＋ 全 token CSS）：图标·标题·说明·动作区·诊断详情（`<details>` 默认收起、mono 键值）。换脸点：`ErrorBoundary`（机制零改动，加 `scale` prop）、`PluginComponent` 的 `PluginUnavailable`（裸 `div>p` → 中性 missing 脸）、`PoolSectionStack`（一行 `scale="panel"`）。词条 lang-defaults 1.0.73（中英）。jsdom 7 例（变体/尺度/动作/详情）。

### fix

- 🔴 **插件商店标签页不再被预览替换**（用户实机：Plugins Store 标签页是斜体、极容易被下一次打开顶掉）：根因是标签创建默认 `pinned:false`（预览态=斜体）且 `reduceOpenOrFocus` 对「已存在」标签页只聚焦、不补 pin——插件入口即使传 `pinned:true`，也只能保证新开是正体。⇒ 与 `reduceCreateTab` Step 1 同口径：`createOpts.pinned === true` 时把已存在的目标标签页也转正；市场插件 1.4.24 的 `openStoreTab` 同笔传 `pinned:true`（新开即正体）。老会话里的斜体页点一次入口即转正。
- 🎚️ **主题配色 `traits` 进注册表**（配合「高对比配色退出用户列表」）：`parseThemeRecipe` 原先丢弃 `colorways[].traits`，导致 `traits.contrast="high"` 的配色既过滤不掉、高对比开关也取不到作者配色。现随配色原样保留。单测 +1。
- 📐 **作者契约 + 机械门禁**：`@linkdesk/plugin-sdk` 0.1.113 —— `validateThemeJson` 新增内容面可读性判据：① 有背景图且未声明 `glass` 时，内容面（`bg-card`/`bg-input`）必须是实色或 alpha ≥ 0.55；② `text-primary` 对内容面**实色合成** ≥ 4.5:1、`text-muted` ≥ 3:1（与引擎 `*-solid` 同口径；玻璃主题豁免实色基契约，避免误杀）。主题作者文档 11（中英）补同一条契约 |
- 🎛️ **外观复位入口归位**（用户实机：「复位」按钮在最底部、默认置灰、点了没反应）：新增动作行「以当前主题为起点」贴在外观模式下方（清我的覆盖 + 分区来源，按**主题基线**重新播种，保持自定义——方便从主题原样微调）；原「全部复位为整体配方」改名「复位分区来源」并归入「整体配方」组（它只复位域来源，不动外观覆盖，旧名承诺过大）。无 `glass` 声明的主题在复位/播种时不再写玻璃键（避免「进自定义凭空开玻璃」）。词条同步语言包 1.0.69 |
- 🔤 **动作按钮「短标签 + 长说明」**（用户实机：按钮里的字太长、且看不懂）：`renderHint:"action"` 的按钮文案改取 `title`（短、一眼懂），`description` 留作行下说明（可长）；行名同步改为「重置为当前主题」「分区来源改回主题」，两行相邻（`整体配方` 组，中间不再隔图标主题）。设置插件 1.0.49 + 语言包 1.0.70 |
- 🫧 **无 glass 主题不再播种玻璃键**（用户实机「切模式/切主题颜色变了」的来源之一）：`seedAppearanceOverrides` / `reseedAppearanceOnThemeSwitch` 在活动主题没有 `appearance.glass` 时不写并摘除 `glassBlur/Opacity/Tint/Saturate`——presence 门控下写了就等于凭空开启玻璃，跟随与自定义视觉不一致。单测相应调整 |
- 🎛️ **外观模式行合并两个入口（方案 A）**：撤掉「重置为当前主题 / 分区来源改回主题」两行——「用主题样式重来」改为外观模式行的**伴生按钮**（同一行、点之前可见；跟随态下点它 = 以主题样式进入自定义），「分区来源改回主题」进本行**齿轮菜单**（壳注册 `settingItemGear` 菜单项、按 `settingKey` 门控，设置插件零改动）。新增配置契约 `actionLabel`（伴生按钮自己的短标签，避免借用行名）；外观模式下拉枚举显示名改**短标签**（跟随主题/自定义），长说明留行描述——控制区从 ~480px 收窄到 ~250px，800px 最小窗不再溢出。设置插件 1.0.50 + 语言包 1.0.71/1.0.72 |

## v0.2.61（2026-11-23）

### feat

- 🧭 **主题极性归一化 · Phase 1**：`data-theme` / 图标反向光晕 / `theme:changed` / 启动快照改用**派生 polarity**——按生效 `text-primary` vs `bg-window-solid` 亮度判，不再照抄作者声明的 `type`。暗配方 + 亮配色等跨明暗场景，四处（CSS、图标、标签、后续编辑器）从同一条真相出发。
  - 新增 `resolvePolarity(tokens, fallback)`；`theme:changed` 增 `polarity`（`themeType` 同值保留兼容），池侧优先读它写 `data-theme`。
  - 快照升 `v2`（`ldk.theme.snapshot.v2`），旧快照静默弃用；单测 +5（跨色/玻璃/相等亮度/回退）。
- 🧭 **主题极性归一化 · Phase 3**：`RecipeMeta` / `ColorwayMeta` 增派生 `polarity`；主题选择器 detail、DynamicSelect 的「（亮色主题/暗色主题）」跨明暗标签改读它——暗配方 + 亮配色不再按声明 type 贴错标签。
- 🧭 **主题极性归一化 · Phase 4**：`theme.schema` 的 `type` 改为**可选 hint**（不写则由 `uiTheme`/token 派生兜底）；colorway 新增可选 `traits`（`contrast` / `colorVision`），高对比/色觉友好作为正交维度进数据面，不再扩 `type` 枚举。
- 🧭 **主题极性归一化 · Phase 5（编辑器 1.0.29）**：Monaco 主题从工作区 tokens 生成——背景/前景/行号/光标/选区/行高亮/悬浮件随主题与强调色走，玻璃/整窗主题不再只有 vs/vs-dark 两套固定色。旧 bug 防线原样保留（`loadThemes:true`、define→set→每 editor update 双路径、DiffEditor 单独登记同批更新、`var()/color-mix()` 先解析成 hex 再回落、字体不塞主题）。
- 🧭 **主题极性归一化 · Phase 6（高对比 + 四套主题）**：新增全局设置 `app.contrastMode`（标准/高对比）——优先用作者 `traits.contrast="high"` colorway，没有则由引擎派生安全高对比（推远正文/表面、强化边框，保留 accent）。官方主题 1.1.0 增亮/暗高对比 colorway；极光 1.1.0 `tintOpacity`＋阅读面 0.66/0.78＋「极光·青」；整窗 1.1.0 `maskColor`＋`mask` 0.22＋「冷月银」。语言包 1.0.68 补对比度词条。

### fix

- 🔴 **玻璃面 `*-solid` 改为「压到窗口基色上」合成**（用户实机，整窗主视觉「月夜」）：实测池里 `--bg-card-solid` / `--bg-input-solid` = `rgb(255,255,255)`——旧实现只去 alpha，把 `rgba(255,255,255,0.10)` 这类**提亮叠层**当纯白实色。⇒ 暗色玻璃主题里任何拿 `*-solid` 当实色用的表面（Monaco 补全框/悬浮件、内容面兜底、引擎派生阅读面候选）全成白块。
  - 新增 `compositeColor(color, backing)`：solid = 面色的 alpha 压在锚面（`bg-window` 去 alpha 基色）上；锚色自合成 = 原值，纯实色主题零变化。单测 +2（合成真值；白光 10% 压深夜底 → `rgb(35,38,44)`）。
- 🎛️ **开关颜色改由「有效强调色」派生**（用户实机：金/紫配色 + 自定义蓝/绿强调时，开关两半撞色系）：旧实现 OFF 轨道吃 `--border`（带配色色相）、OFF 圆点吃 `--toggle-knob`（玫瑰窗/极光把它写成配色 accent）、ON 圆点吃主题的 `toggle-knob-on`——强调色一旦独立，三处各说各话。
  - 新契约：OFF 轨道 = 中性墨色 alpha；OFF 圆点 = **有效 accent** 柔化色；ON 轨道 = 有效 accent；ON 圆点 = `text-on-accent`。
  - 引擎：`text-on-accent` 并入 accent 组（`accent:changed` 单源），自定义强调色时按亮度重算（浅→黑、中/深→白），跟随主题时尊重主题声明；`theme:changed` 载荷继续剔除 accent 组防跨帧振荡。
  - `toggle-knob` / `toggle-knob-on` 退役（不再消费）；主题作者文档 02（中英）注明。
  - 视觉实测 4 组（午后+蓝 / 晚祷+绿 / 整窗+绿 / 默认+蓝）：OFF 中性轨道 + accent 柔化圆点、ON accent 轨道 + 对比圆点，两端同色系。
- 🪟 **有底图主题的「内容面可读性下限」**（用户实机：整窗主视觉·跟随模式下串口日志/卡片文字消失）：主题挂了背景图却没声明玻璃时，旧实现把作者的低 alpha 提亮叠层（`bg-card: rgba(255,255,255,.10)`）原样透到照片上——白字压白玻璃。现规则：**有底图 + 内容面（bg-card/bg-input）+ 作者 alpha 低于 0.55** ⇒ 按 `*-solid`（合成实色）抵到下限；实色/高于下限/无底图 ⇒ 零变化。新增 `colorAlpha` 作为 alpha 判据。单测 +3。
- 🖼️ **压图墨色按对比度挑**（同批实机：市场 Hero 标题「黑字压黑图」）：旧派生「暗遮罩 → `text-on-accent`」在暗主题且强调色偏亮时取到**暗墨**（金底黑字），正好压在暗遮罩上。改为 `text-primary` / `text-on-accent` 两候选按对遮罩的对比度取高者；浅遮罩配深墨的既有语义不变。单测 +1。
- 🎚️ **高对比配色退出「Colors」列表**（用户实机：内置主题里「高对比」既在顶部 Contrast 开关、又在配色下拉里出现两次）：`traits.contrast="high"` 的 colorway 改判定为**对比度开关的内部资源**——`theme.listRecipes()` 元数据、`app.themeColor` 可写 enum 一律只列普通配色（单写法 `userSelectableColorways`）；选高对比时引擎改取**同极性作者高对比配色**覆盖生效集（稀疏合并），没有才走派生。存量「手动选了 High Contrast 配色」一次性退役回配方默认（`appearance-contrast-colorway-retire` 补跑）。单测 +3（过滤 / 异常数据保底 / 作者配色生效）。
- 💾 **跟随 ↔ 自定义不再销毁用户覆盖**（用户实机：切一次跟随，壁纸与玻璃值全没了）：切 follow 先把 13 覆盖 + 域来源 + 配色源抄进 `customStash`（localStorage，纯 UX 快照），再按原样复位；切回 custom 时——**有用户改动 → 原样恢复**，**没改动（种子原封）→ 按当前主题重新播种**（=「在跟随主题基础上微调」的起点）。「以当前主题为起点」仍可随时用「复位外观覆盖」一键到位。单测 +3。

## v0.2.60（2026-11-23）

### feat

- 🎨 **ColorPicker 2：RGBA / 透明度能力档**（作者面新字段 `allowAlpha`）：调色器从 hex-only 升级为 hex/rgb(a)/hsl(a) 通吃——SV ＋ 色相 ＋ alpha 条 ＋ 棋盘格 ＋ 28px 小预览 ＋ 预设（可带 alpha）；版式按交互稿逐项对齐（260 宽、实测 329/307 高、滑杆 1fr+40 数值列、取消/应用右对齐）。  - **默认零变化**：颜色键不声明 `allowAlpha` ⇒ 不显示 alpha 条、输出 `#RRGGBB`（强调色等参与对比度的键保持不透明）；声明 `true` ⇒ 多一条 alpha 条、输出 `rgba(r,g,b,a)`（alpha=1 仍写 hex）。`app.glassTint` 首个开启。
  - **每个 GUI 动作都有命令**（硬约束 26）：一条结构化命令 `color-picker.session` 收口 open/setHsv/setHue/setAlpha/setValue/applyPreset/apply/cancel；`color-picker.pick` 增 `allowAlpha`，可返回 rgba。落盘仍只走 `configuration.set`。
  - 提交语义：拖动/输入只改预览，点「应用」或 Enter 才回调；取消/Esc/点遮罩不写值（旧版是边拖边写）。
  - 解析/格式化单一实现 `@linkdesk/ui/color`（`parseColor` / `formatColor`，导出给插件复用）；ColorField 色块垫棋盘格。
  - 契约：`LinkDeskConfigProperty.allowAlpha`；`plugin.schema.json` 两份拷贝同步；作者文档 20/03/19（中英）。
- 🔔 **壳侧路过型回执统一走轻 toast**：复制类动作（插件 ID / 设置项）、「当前已是最新版本」等不再写通知面板、也不唤醒铃铛，统一经 `showTransientToast` 由 `toastRouting` 判面——底中 3s 路过；错误、多动作、超宽/多行、常驻仍自动降级面板。壳内不再各自预判 `presentation`（第二把尺）。
- 🧭 **图标点击归一到命令面（`iconCommand`，作者面新能力）**：`contributes.viewsContainers.<id>.iconCommand` 声明一条命令 ⇒ 点插件图标 = 切到该容器**且执行该命令**；「点我的图标该干什么」由插件定义，壳不再靠 `tab type == pluginId` 的隐式约定去猜。图标点击、侧栏按钮、AI 调用从此汇到同一条命令——AI 不必模拟鼠标。未声明/命令未注册 = 旧行为一字不变（回落 tabOnly 直开 / `{pluginId}.openTabOnIcon`）。多容器选择：`id === pluginId` 优先、其余按声明顺序、`main` 容器忽略。
  - 契约：`ContributesViewsContainers[string].iconCommand`；schema 三份拷贝同步；作者文档 08 §二 / 03 §3.11 / 21 §2.2（中英）。
  - 市场插件 1.4.9 首个消费：`viewsContainers.marketplace.iconCommand = "marketplace.openStore"`（图标 = 切侧栏 ＋ 打开/复位商店首页）。

### fix

- 🌗 **墨色契约拆成两个键：`surface-ink`（内容面）＋ `surface-media-ink`（压图面）**（商店 Hero 浅色主题实机）：玫瑰窗的深棕正文色被拿来当压图色，Hero/封面文字在深遮罩上只剩轮廓；极光玻璃「深遮罩＋浅字」所以正常。现在 `surface-ink` 跟 `text-primary` 同极性（卡片/浮层），压在 `surface-media-scrim` 上的 Hero/封面文字走 `surface-media-ink`——必须与遮罩反向。主题修 1.0.5（内容墨深棕＋压图墨暖白＋遮罩转中性），市场插件 1.4.13（Hero/封面 hover 用 media 墨，卡面内容用 surface 墨），地板均抬到 **0.2.60**。
  - 系统补强：引擎在主题**未声明 `surface-media-ink`** 时按遮罩亮度自动派生（暗遮罩 → `text-on-accent`；亮遮罩 → `text-primary`），单测 2 例。
  - 作者门禁：SDK 0.1.105 的 `validateThemeJson` 增加 WCAG 4.5:1 对比校验（`var()`/`color-mix()` 跳过），暗字压暗遮罩直接判红；作者文档 02（中英）写明两键分工。
- 🪟 **玻璃主题在「跟随主题」下也合成表面（主题作者的一处系统性坑）**：旧引擎只在用户动过玻璃配置（`app.glassBlur/Opacity/Tint/Saturate`）时才跑 `synthesizeGlassSurfaces`，跟随主题时表面色写什么就渲染什么——主题声明的 `glass.opacity` 只影响 tint 层和「切自定义」的种子。于是玻璃主题在跟随主题下前面板全实、右键菜单/下拉没有磨砂，作者只能靠 colorway 写 rgba 绕；官方 schema 却写着 `opacity` 是表面不透明度基线。
  - 新语义：`getThemeGlassSurfaceSpec(glass)`——用户配置优先；否则**主题声明了 glass 就激活**，alpha = `glass.opacity`（缺省 0.5）。跟随主题与自定义都合成，colorway 表面色按**基色**处理（自带 alpha 不再二次相乘）。
  - **新增 `glass.tintOpacity`**（缺省 = `opacity`）：tint 盖片厚度与表面 alpha 解耦（例：表面 0.55 + tint 0.275）；CSS 用 `--glass-tint-opacity`，缺省回退 `--glass-opacity`。
  - 向后兼容：无 `glass` 域的主题（纯配色 / 整窗主视觉）零变化；已有玻璃主题的 rgba 表面色在新引擎里仍得到同一 alpha（`-solid` 保存去 alpha 基色）。
- 🧪 引擎单测补 4 例（跟随主题按主题 opacity 合成 / 无玻璃主题不动 / 用户值优先 / tintOpacity 独立写），`ThemeEngine` 15 文件 280 例全绿。

### docs

- 作者面 `11-主题制作`（中/英）＋ `02-主题字段速查`（中/英）：写死「表面色 = 基色、透明度只认一个旋钮」；`glass.opacity` / `tintOpacity` 语义；旧「表面色必须 rgba」偏方标注作废。
> 📦 **0.1.x 版本线的完整说明已归档**：[`docs/04-软件更新/CHANGELOG-归档-v0.1.md`](docs/04-软件更新/CHANGELOG-归档-v0.1.md)（54 段；2026-10-01 首次执行「主文件 > 50 版 或 > 300 KB 即归档」的体积纪律）。**本文件只留当前版本线**（0.2.x）。归档只治仓库体积——`CHANGELOG.md` 不进安装包 / npm 包 / 插件 zip，三个分发面本来就不带它。

## v0.2.59（2026-11-21）

### 累计摘要（自上一发布版 v0.2.53 起随本版一并出货）

- **0.2.54**：设置页左侧导航的本体组四行有了图标（通用／主题／AI 接入／默认打开方式）——墨线稿、随主题墨色翻转；`iconSource` 新增 `"shared"` 形态（按名引用共享图标注册表），盘上资产／图标主题成套／设置页整套替换三个替换口全占。
- **0.2.55**：轻 Toast 能力回归（`toasts`）——底部居中路过型回执，错误/需决策/长文本自动降级铃铛面板；同 key 合并、栈上限 3、hover 暂停计时、reduced-motion 降级。
- **0.2.56**：插件市场基建·壳三刀——`pluginManager.installFromDirectory` 本地安装（五类结构化回执）、付费裁决层（`licenses` Ed25519 离线验签＋安装门 licenseRequired＋机器指纹）、图标点击直开标签（`{pluginId}.openTabOnIcon`，默认关）。
- **0.2.57**：点更新不再把新版本装到 C 盘、旧目录原封不动——更新腿补 `--dir=<当前 exe 所在目录>`；引导器静默路径无 `--dir` 时回落 `FindInstalledDir()`（兜住 0.2.53 及以前的旧更新器）；PATH 写入改路径敏感并摘旧标记。
- **0.2.58**：共享 `<ContextMenu>` 两个消费能力补齐——顶层注入项 `onSelect` 透传、新 prop `keepOpenOnSelect`；外观零变化。

### fix

- 🖥 **插件视图升为尺寸容器（归一化）**：主区标签内容层加稳定类 `.ldk-tab-content`（`container-type: inline-size`，单面板与分屏同源）——插件布局可按**自己所在面板宽**做响应式，不再被「窗口宽不等于视图宽」坑。宿主新增告示条文本地板：`[role="status"]`/`[role="alert"]` 内 `span/p/b/strong/em` 给 `min-inline-size: min(100%, 8em)` ＋ 条内换行。背景：分屏/窄面板里 `@media (max-width)` 不触发 ⇒ 告示条被挤成「一行一个字」（历史反复十余轮）。生成物同笔：host-css 名册 / host API 面 / 无锚选择器基线（+2 站点）。
- ⚠️ 插件侧若仍用 `@media (max-width)` 判布局，窄面板下仍会保持桌面布局 —— 需改 `@container`（插件市场已全改并加门禁 `responsiveByContainer.test.ts`）。

## v0.2.58（2026-11-21）

### feat

- 🧩 **共享 `<ContextMenu>` 两个消费能力补齐**（第一方插件市场换装前置，2026-11-21）：① `MenuItemDescriptor.onSelect` 顶层注入项透传（此前只有动态子项能带池侧回调，顶层注入项拿不到，消费方被迫自绘菜单）；② 新 prop `keepOpenOnSelect`（打勾式多选菜单：选中不关、连续勾选；缺省 false，既有消费方行为不变）。外观零变化——菜单仍走原磨砂玻璃（`--bg-card` ＋ 浮层地板）。

### docs

- 契约类型面同步（`@linkdesk/contracts` 0.1.48）＋ ui 0.2.64 重发。

## v0.2.57（2026-11-20）

### fix

- 🧭 **点更新不再把新版本装到 C 盘、旧目录原封不动**（2026-11-20 用户实机立案「更新链安装目录分叉」）：软件装在自定义目录（如 `D:\01link\linkdesk`）时，点「检查更新 → 安装」发现新版本被装进默认目录 `%LOCALAPPDATA%\Programs\linkdesk`，D 盘仍是旧版——机器上出现两个版本，PATH 还停在旧目录（外部 AI 调 `linkdesk` 命中的是 0.2.40）。根因三条：① 更新腿拉起安装器只发 `/S --force-run`，**从不带 `--dir`**（文档却写着「更新链永远带 `--dir`」，单测把缺省参数钉死成两个 ⇒ 测试与生产不同形状）；② 引导器**静默路径不认已装目录**（`RunSilentInstall` 直接落 `DefaultInstallDir()`，只有界面态才从 ARP 反推）；③ PATH 写入标记 `PathAdded` **只判非空、不比路径** ⇒ 换目录安装整段跳过，PATH 永远停在旧目录。修法：更新腿补 `--dir=<当前 exe 所在目录>`（单测改为断言必须含它）；引导器静默路径在无 `--dir` 时先 `FindInstalledDir()` 回落（**0.2.53 及以前的旧更新器不带 `--dir`，靠这条兜住过渡**）；`AddToPath` 改成路径敏感＋换目录时摘掉旧标记段与 ARP 旧安装目录（备份同步改成摘干净后的原值，卸载不复活旧目录）。安装器改动**只有出安装包才生效** ⇒ 随本版攒批，未单独发版。

## v0.2.56（2026-11-20）

### feat

- 🧩 **插件市场基建·壳三刀（Marketplace-Store 批1）**：① **本地安装** `pluginManager.installFromDirectory(path)`——单插件文件夹或 .linkdesk-plugin 离线包复制进用户安装家（与网络安装同路：账本→注册→lifecycle），五类结构化回执（bad-manifest/unsafe-id/core-forbidden/exists/io），拒 core:true 自封内置；② **付费裁决层住壳**：新增 `licenses` 命名空间（verify/list/remove，Ed25519 离线验签走主进程，权益存 {userData}/licenses.json）＋安装门扩付费（条目声明 pricing.model 而权益缺失 → licenseRequired 拦下，与 minAppVersionGate 同位）＋ `env.machineFingerprint`（MachineGuid＋主板序列 sha256 前 16 位，重启/换端口稳定）；③ **图标点击直开标签可选开**：侧栏插件声明 `{pluginId}.openTabOnIcon`（布尔，默认关＝现状零差异）时点图标侧栏＋标签同起。配套：契约包/SDK dev-host mock 同笔重生成，api-surface 快照追平。

## v0.2.55（2026-11-20）

### feat

- 🔔 **轻 Toast 能力回归（`toasts`）**：底部居中的临时轻提示这一层 UI，2026-11-19 用户授权恢复（E6#72 删除令改判——同 store 不同名不同角落，非回滚）。插件/壳经 `window.linkdesk.toasts.show({message, key?, severity?, action?, ttl?})` 弹「已复制／检查完成」这类**路过型**回执；错误／需决策／长文本自动降级铃铛面板（壳侧纯函数路由，调用方不预判）。同 key 合并不叠卡、栈上限 3 最旧先退、hover/焦点暂停计时、reduced-motion 降级、× 常驻占位。**配套**：命名空间矩阵/契约包（`@linkdesk/contracts` 面变更累积待发 npm）/作者面文档双语同笔；插件卸载即清其来源条目（B20）。首个消费者 = Marketplace-Store「检查完成」轻反馈（棒 15 接入）。

## v0.2.54（攒批进行中）

### feat

- 🎨 **设置页左侧导航的本体组四行有图标了**（通用／主题／AI 接入／默认打开方式）：四枚专项设计墨线稿（B 方案——与插件组彩色块「本体/插件」天然区分：插件＝有块·彩色，本体＝无块·墨线随主题），以 **IconRegistry 共享图标名**声明（宿主默认项 `app.group-*`，启动期登记）——消费端按名查共享图标快照（随 `iconTheme:changed` 广播进池）渲染 **ink 剪影**（mask ＋ 主题文字墨色，亮暗自动翻转）。替换口三层全占：盘上默认资产、图标主题成套覆盖、设置页整套替换。配套：`iconSource` 新增 `"shared"` 形态（按名引用注册表共享图标——schema 里早已承诺的作者契约本版补全）、`contributes.icons` 默认项支持 `url` 图片资产（作者面 schema 三拷贝＋文档双语同笔）；设置插件 1.0.42（地板抬 0.2.53）消费端接线——⚠️ 四行点亮需设置插件 1.0.42 到位（已收录官方目录，软件内市场可更）。

### 作者轴

- `@linkdesk/contracts` **0.1.45** ＋ `@linkdesk/plugin-sdk` **0.1.93** ＋ `@linkdesk/ui` **0.2.59** ＋ `@linkdesk/plugin-docs` **0.1.77**（2026-11-18，同链独立发版——本体组图标契约链）：contracts 补 `ConfigurationContribution.icon`（共享图标名）＋ `iconSource` 枚举 `"shared"`（7 处 union 位同笔）；sdk schema 补 `iconSource:"shared"` ＋ `contributes.icons.default.url`（⚠️ **0.1.91 的 schema JSON 有语法伤、0.1.92 当即重发订正**——插入字段漏逗号，而「三拷贝字节同步」门只比拷贝不验语法＝假绿；发版前当场 `json.loads` 记为固化动作）；ui 补 `PluginIcon` 的 `sharedIcons` 注入面＋ink 剪影渲染分支＋`SharedIconDefault` 类型（0.2.58 订正 tarball 内坏括号测试件、0.2.59 订正 barrel 计数注释——两次重发均非功能变化）；plugin-docs 0.1.76→0.1.77 随 ui-surface 账本与作者文档重生成。

## v0.2.53（2026-10-07）

**分屏的两栏此前看起来是一整块，聚焦那圈强调色的边线还常常被标签栏和页面内容盖住、不少页面里根本看不见；这一次两栏各自成立，聚焦哪一栏就在哪一栏四周显出一圈强调色边线。**

### fix

- 🖼️ **聚焦环不再被内容盖住**：那圈强调色环此前画在面板自己的绘制层里、位置在标签栏与页面内容**之下** ⇒ 只要标签栏或页面本身不是半透明的，就被整个盖死（内置深色与浅色主题下实测可见像素为 **0**，只有半透明主题才碰巧露出来——「有时看得见、有时看不见」就是这个原因）。现在它改画在面板最上一层：页面里放什么图、什么底色都不再遮挡，四边都在，粗细不变，也不吃鼠标点击（点面板空白处聚焦照常）。
- 🧱 **分屏两栏各自成面**：分屏时两栏此前是同一个主区里两个没底色、没圆角的方块，彼此只靠一段透明命中区和三个小点区分 ⇒ 视觉上「连着的」。现在分屏才给每栏铺上标签条同色的底、套上分区圆角与投影，栏间按缝法则留出细缝；标签页内容同步内缩同样的距离、吃掉同一个圆角——此前「环是圆的、内容是直角」的那道斜切消失。单面板不加这些，外观与从前一致。
- 🔘 **栏间分隔用回了三个小点**：分屏缝上的标识现在与分区（zone）分界线**完全同一套**——常态居中三个小点，鼠标悬停时整条强调色细线淡入、小点淡出；分屏与分区两处说同一种视觉语言（此前试过把分屏侧改成常显细线，按实机效果本轮撤回）。
- 🧮 **右栏（下栏）外缘不再越界**：分屏切分时把缝宽一起算进了可分配总量，第二栏被推到 100.4% 的位置 ⇒ 它最外侧那圈边线落到窗口之外（左右分屏看右边、上下分屏看底下那一点点，都会缺一截）。现在先扣掉缝宽再按比例分：50/50 时两栏各 49.8%、右缘正好 100%，四边环全周可见——两栏仍等宽，拖拽比例、双击复位与嵌套分屏的读数都不变。
- 🔗 **手册里的章节链接点了不再弹浏览器黑屏**：AI 操作手册正文里的章间链接（如「02-命令与API索引」）此前被当成外链一律新开窗口——dev 下被外链门禁送进系统浏览器、开一个 localhost 黑页，打包版则点了毫无反应。现在这类相对链接在手册页内直接拦成章节跳转（点链接 = 点左栏章节，正文与导航高亮同步切换），指向真实网页的外链照旧新开不受影响。实机验证补掉一个坑：渲染链会把非 ASCII 链接**百分号编码**后才落 DOM，匹配章 id 前先解码还原，否则中文文件名一个都跳不动（隔离实例真鼠标点击验收通过）。
- 🧭 **手册里的仓内链接改成真网址**：06 章 CDP 坑表等处把 `scripts/dev/README.md` 这类**仓内路径**做成了链接——手册读者是用户机零源码的 AI，点开只能是 localhost 乱码页。现在仓内指路一律改 GitHub 真网址（`Encaron/linkdesk` 分支 electron，共 4 处），页内死锚点去掉链接改纯文本；手册生成门禁新增「自足性」正负控：全册 md 链接禁止逃逸手册目录（`../` 与 `/` 开头），复发即红。
- 📄 **新建的无后缀文档不再是欢迎页**：文件树新建一个没有扩展名的文档（以及 `Makefile` 这类无扩展名文件），点开却显示欢迎标签页、既没有编辑器也没有任何提示——根因是「没有扩展名」的文件在三个入口（主进程总闸、文件树、命令行/系统打开）被各自短路、根本不去问系统该用谁打开。现在一律照常询问，按系统裁决落标签：默认落到编辑器，直接可编辑；搜索结果里双击无后缀文件的「点了没反应」死点同笔修掉。点开头文件（`.gitignore`）经命令行/系统打开同样受益。（生效条件：配套的 file-tree 1.0.31 已发；本壳版本发出后安装版即见效。）
- 🗂️ **装了阅读器之后仍能把文件「以文本方式打开」**：「打开方式…」面板与设置页「默认打开方式」管理器的候选此前只列**声明**过该类型的插件——`.pdf` 一旦装了阅读器，编辑器就从两处候选里消失，用户除了卸载阅读器没有任何路把文件按文本打开。现在有声明者时，兜底挂牌者（通常是编辑器）也进候选，「设为默认」也接受它（welcome 提示页仍不可指派）；没有声明者时行为不变。配套：编辑器插件 1.0.25 的二进制提示页新增第三颗钮「仍旧以该编辑器插件打开」（强制文本态可编辑可保存、写前确认）。
- 📌 **标题栏的置顶按钮不再「点了没置顶、之后再也取消不了」**（真 bug）：这个按钮此前只跟着「置顶状态变化」的通知走，自己从不问窗口现在到底置没置顶——而置顶偶尔会「报成功其实没生效」（通知说已置顶、窗口并没有），按钮便一直显示成「已置顶」；此后每次点击都在发「取消置顶」，对一个本来就没置顶的窗口那是空操作、连通知都不发，于是按钮彻底卡住，只能重开软件。现在每次点击都以窗口的**当前真实状态**为准来推导该做什么（该置顶就置顶、该取消就取消），点错方向这种事不会再发生；主进程侧同时补上落地核实——设完发现没生效就强制重设一次，并且只把**核实过**的真实状态告诉界面，界面从此不会再被「假成功」带偏。

### 作者轴

- `@linkdesk/ui` **0.2.56**（2026-10-07，独立发版）：`MarkdownView` 新增**可选** `onRelativeLink` 回调——提供时无 scheme 相对链接（如 `02-章名.md`）的点击交给调用方，返回 true 即内部消化不弹外窗；不提供行为零变化（marketplace 详情页等既有消费方不受影响）。随本版「手册链接内跳」修复同笔漂移收口。
- `@linkdesk/plugin-sdk` **0.1.89**（2026-10-07，独立发版）：README 单行行尾空白订正（生成器产物对齐），零内容差异——收掉 0.1.88 记基线后遗留的货架漂移。
- `@linkdesk/contracts` **0.1.43** ＋ `@linkdesk/plugin-sdk` **0.1.88**（2026-10-07，同链独立发版——软件本体不动，dev 继续测）：**作者面注释全面英文化、零行为改动**。契约源 `src/core/api/**` ＋ `src/core/types/**` 共 40 个文件的 JSDoc 全部译为英文（重勘实测约 1776 行中文注释归零；池档 2026-09-14 旧读数 34 文件/651 行已过期，范围扩大主因是后续各案持续往契约面加类型）。连带英文化：契约生成器与速查表生成器的**产物模板**（`linkdesk.d.ts` 头注/ambient/`// ── Contract types ──` 分隔、mock 树头注、速查表 README 头段与 deprecated alias 格）；类型图从壳内 5 个文件（splitTree / KeybindingRegistry types / MenuRegistry / WorkspaceService / tabDragTypes）借进 d.ts 的注释行同步英文化、壳内其余注释不动。类型、签名、wire 载荷、运行时值一字未动（`serial:system` 的中文状态横幅是真 wire 值，仅注释样例改描述性英文、真值由测试持守）。效果：作者 IDE 悬停 `window.linkdesk.*` 与 npm 页面速查表从此全英文。同笔附带：`npm run check` 新增侧栏容器形态静态门禁（`check-sidebar-container-shape`，判据见待抉择池档）。

## v0.2.52（2026-10-07）

**同一件事在哪个入口都是同一个名字：顶部菜单栏、齿轮菜单、命令面板、状态栏此前对同一条命令、同一组命令各叫各的名字，这一次收口；「默认打开方式」管理器补上检索与排序，搜索栏那个会把全局快捷键一起吃掉的过滤框也修好了，顺手修掉英文界面下露出一整句中文的内存告警。**

### 累计摘要（自上一发布版 v0.2.50 起随本版一并出货）

- **0.2.51**：同一条命令的快捷键在软件里任何地方都是同一种写法（顶部菜单栏、齿轮菜单、各标签页右键菜单、设置页与快捷键页的行齿轮、命令面板逐字相同；没有绑定快捷键的命令照旧不显示键帽）。「当前生效项」的标记也归一——语言选择器改用名字左侧对勾 ✓（原来标成右侧灰字「当前」），三种选择器同一个标记语言。

### fix

- 🧭 **「切换开发人员」与齿轮菜单的「切换插件 DevTools」原是同一命令的两个名字**：现在顶部菜单栏、齿轮菜单、命令面板、快捷键页一律叫「切换开发人员工具」；命令面板里那格归属也从动作名（切换 DevTools）改成「开发人员」——菜单里的命令名与命令面板的写法不再打架。
- 🏷️ **主题类命令的名字与归属分家**：`Ctrl+K Ctrl+T` 等三条主题命令此前把「主题：」「外观：」「混搭：」写在名字头上、归属格留空，现在名字只留动作（选择主题 / 复位外观覆盖… / 复位为整体配方…），归属统一进「首选项」分类格；状态栏悬停的主题提示也从「切换主题」改成与命令同名的「选择主题」。
- 🌐 **英文界面不再冒出一句中文**（真 bug）：内存占用偏高的提醒此前是一句硬编码中文，英文字典里没有这条 ⇒ 英文界面直接显示中文。现在这句话进了翻译链（英文用户看到英文），并把内存读数一起带上（`512 MB / 1024 MB`）。两处内存读数的取整写法收成同一个函数，单位换算口径各按采样源保留，没有硬并。
- 📋 **空列表的写法归族**：「无可用主题配方」「暂无可用视图」这类混血写法统一到多数派「暂无 X」（如「暂无主题配方」「暂无视图」，中文侧原有的后半句提示照旧保留）；面板视图选择器里「已隐藏」不再把归属格顶掉——归属永远显示「插件 · 容器」，隐藏状态挪到第二行小字。
- 📄 **AI 助手回执引对了按钮名**：设置页那枚按钮的提示语里此前把它叫「重置为默认项」，照这个名字在设置页找不到按钮；回执已改引真名「重置此设置」。
- 🧪 **新增体检 8 条把口径钉死**：命令元数据体检（分类前缀不许手写进名字、分类取值须住正典词表、状态词不许占用归属格、菜单不许冗余覆写命令名），每条都配反例自测——以后新命令写歪会当场报红，不靠人眼。
- 🗂️ **「默认打开方式」管理器补齐了检索与排序**：设置页那组管理界面里多了卡内工具条——候选类型较多时出现输入框（输 `.py`、`python`、`PY` 任意一种都能命中），可一键折叠全部并复位，排序能在字母序与「开发者声明次序」之间切换。「系统「打开方式」登记」从只读折叠块改成普通行。
- ⌨️ **搜索栏的过滤框不再吃掉全局快捷键**（真 bug）：「要包含的文件」「要排除的文件」两个框连点两次（点进 → 点走 → 再点进 → 点走）之后，命令面板等全部全局快捷键会集体失灵，只能重开软件；现已修复。
- 🎨 **「跟随主题配方」的黑白分半预览块不再串色**：这个色块在玻璃型主题下左右最外各 1px 会显示对侧颜色（黑边冒白、白边冒黑），现已修正。
- 🔤 **管理器里的插件名跟着界面语言走**：这处管理界面显示的插件名（卡头、候选下拉、「默认：X」）此前一律不翻，英文界面下照旧露出原文；现已接入翻译链（插件标识这类机器名不翻，照旧原样显示）。
- 📐 **共享输入框接回圆角标尺**：这类输入框此前是整族输入框里唯一恒直角的一个，现在与其它输入框同一套圆角，跟随外观设置里的圆角滑杆与主题。

### 说明

- 📄 **安装包内嵌的第三方组件与许可**：解开安装载荷用的是 **7-Zip** 官方解包器 `7zr`（**LGPL**，版本 **26.04**，许可与源码见 https://www.7-zip.org/ ）；界面用的是 **Newsreader** 与 **Geist** 两款字体的拉丁子集（均 **SIL OFL 1.1**，随包附 `OFL.txt`）。软件本体仍是 MIT。

### 作者轴

- `@linkdesk/ui` **0.2.48**（2026-10-06，独立发版——共享 UI 包，软件本体不动）：**「默认打开方式」管理器的组装视图**随包出货——`ManagerView` ＋ `CardRow` / `ContestedRow` / `buildManagerModel`（含 `orderRows` / `filterRows` / `normalizeExt*` 推导族）＋ `ldk-famgr` 族段。第三方的设置插件从此能把这张管理界面**整只**装进自己的页面，不必自画一份（补记：该版已发 npm，本文件当时漏记）。
- `@linkdesk/ui` **0.2.49**（2026-10-06，独立发版）：**⚠️ 该版的分段预览修复未生效**——只给 `.ldk-segment-preview` 基类补了 `background-origin: border-box`，而 `.ldk-segment-preview--split` 用的是 **`background` 简写**（`--accent` 同）：简写会把 `background-origin` 一并重置回 `padding-box`，基类那行于是白写。逐像素实测与修前**逐字节相同**（左右边框列 `#F2F2F2` / `#272727`，即用户报的那对互换）。真正落地的修法见下一条 **0.2.50**。
- `@linkdesk/ui` **0.2.50**（2026-10-06，独立发版）：**分段预览色块左右各 1px 串色**的真修复——两个变体改用**长手**（`background-image: linear-gradient(...)` / `background-color: var(--accent)`），让基类的 `background-origin: border-box` 活下来（并写下 🔴 注释：本件变体一律禁 `background` 简写）。根因是**铺贴几何**而非配色：全局 `box-sizing: border-box` 下盒子的 padding-box 比 border-box 每边少 1px，而渐变本身没有固有尺寸、`background-repeat` 缺省 repeat ⇒ 铺贴块（50×28）在 52×30 的绘制区里环绕一圈，多出的左右两列压在 `--separator` 边框底下——边框不透明时被盖住，半透明主题（`aurora-glass` 0.06 等）就露成「左侧取到渐变末列 = 浅、右侧取到首列 = 深」。实测读数：修后左/右边框列 `#272727` / `#F2F2F2`（＝分别取到深/浅两半并叠 6% 白），修前为 `#F2F2F2` / `#272727`。铺贴几何是盒子自己的属性 ⇒ 修在基类，凡用本件者一并正确；设置插件那份同名几何（私有 `.settings-segmented-swatch` / `.settings-font-tone-half`）同笔删除，改吃本共享原子。
- `@linkdesk/plugin-sdk` **0.1.86**（2026-10-06，同链独立发版）：随包三份清单**同笔重生**——`schemas/host-css-names.json` 补收共享管理器族段 `ldk-famgr-*` 22 类 ＋ `ldk-plugin-card-toolbar`（1.2／1.8 欠账，共 23 类）；`schemas/ui-surface.json` 补 `SETTINGS_HIDDEN_HINTS` / `isSettingsHiddenHint` 两条（`since 0.2.52`，账 90 → 92）；`schemas/host-reserved.json` 添三条**退役登记**（`settings-assoc-*` 族段 → `ldk-famgr-*`、`OsFollowBlock`、`FileAssociationsManagerView`，落点均为「无落点」——插件私有件随件删除、壳源码面零残留）。作者照清单写样式、照账算地板，都不会误判。
- `@linkdesk/contracts` **0.1.42**（2026-10-06，同链独立发版）：`PoolQuickPickItem` 的 `checked` / `category` 两处**注释级**更新（类型面一字未增删）——`checked` 写明两语义并存（①「当前生效项」②「开关态」，⛔ 不再添第三用途）、`category` 写明「归属／分类／附注专用，状态不许借这一格」。
- `@linkdesk/plugin-docs` **0.1.71**（2026-10-06，同链独立发版）：作者手册中英同笔——`ui` 新共享件一节、`19-组件速查` 补 `ManagerView` 与卡内工具条槽、`10-如何造一个设置插件` 补共享件段、`05-插件UI写法规约` §12 补槽位与族段、`16-命名规范` 补族段账指针。
- `@linkdesk/ui` **0.2.51**（2026-10-06，独立发版——共享 UI 包，软件本体不动）：**两件设置控件转正归共享层**，出处是《分段预览色块边缘串色》案尾巴 T1／T2——`ColorField`（色块 ＋ 即时写文本输入；调色弹层仍由调用方接共享 `ColorPicker`，本件不起层）＋ `ObjectEditor`（键值行：键改名／布尔／数字／文本／删行／加行；文案一律经 props 注入，件内⛔ 无中文、不做翻译）。此前 `color` / `object` / `array` 三类键的渲染体住**设置插件私有件**（含私有 CSS），现按判据 A（消费**宿主声明**——`uiHint` 就是宿主声明——的控件住壳或共享件）整件上移；换一只设置插件那三类键原样画不出来 ＝ GUI 退化，故这一笔是必搬而非顺手搬。设置插件那份私有 CSS 族段 `.settings-color-*` 同笔删除、改吃本共享件（两件 `since 0.2.52`）。
- `@linkdesk/plugin-sdk` **0.1.87**（2026-10-06，同链独立发版）：随包两份清单**同笔重生**——`schemas/ui-surface.json` 账 92 → **94 条面**（新增 `ColorField` / `ObjectEditor` 两条，`since 0.2.52`）；`schemas/host-css-names.json` 补收 **11 类**（`ldk-color-field` / `__swatch`，`ldk-object-editor` 及 `__row` / `__key` / `__colon` / `__toggle` / `__toggle--on` / `__value` / `__delete` / `__add`）。作者照清单写样式、照账算地板，都不会误判。
- `@linkdesk/plugin-docs` **0.1.73**（2026-10-06，同链独立发版）：`19-组件速查`（中英）随 `ui-surface` 同笔重生——37 组件 ／ 94 条面。⚠️ **订正：0.1.72 是空转版**——真源重生后漏跑 `npm run docs:build`（产物目录 `packages/plugin-docs/docs/` 要从 `docs/03-插件制造/**` 拷一次），于是发出去的那份速查仍是旧的（`ColorField` / `ObjectEditor` 两行不在包里）。npm 一发不可撤 ⇒ 只能抬版本重发：0.1.73 已**核过包内实际内容**（解包后 `0.2.52` 行五件齐全），`npm run check` 里 `[plugin-docs] 产物与真源一致` 那条腿现已转绿——这条腿就是为这种漏拷而设的。
- `@linkdesk/plugin-docs` **0.1.74**（2026-10-07，同链独立发版）：作者面《UI 写法规约》§6 补**两条读取面纪律**——**宿主已解析过的文案**（如已由宿主 `t()` 过的 `label`）原样显示、⛔ 不二次 `t()`；**自己声明的文本以变量形态回来**时必须 `t(变量)`（附 `{row.handlers.map((h) => <option>{t(h.label)}</option>)}` 片段），并写明两道字面量门**只收中文字面量**、这类「值是变量、本该翻却没人翻」原理上看不见（出处《共享输入框圆角与候选名漏译》轴二 － 台账 P10）。中英两份同步（`docs/03-插件制造/05-插件UI写法规约.md` ／ `docs/03-plugin-authoring/05-ui-conventions.md`）。
- `@linkdesk/ui` **0.2.52**（2026-10-06，独立发版）：**同件 CSS 去重**——上一版 `ObjectEditor.css` 里「布尔开关」与「删行」两个方形按钮各写了一份同样几何（9 行 ／ 61 token），被 `npm run duplication` 的 jscpd（配置 `exitCode: 1`）当场判红；改成**两条选择器合用一条规则**，差异（`border` / `transition`）留各自那条，渲染结果一字不变。字节变了 ⇒ 货架核对会认作漂移，故抬版本重发（0.2.51 的组件面与本版相同，只是带着那份重复）。
- `@linkdesk/ui` **0.2.54**（2026-10-07，独立发版——共享 UI 包，软件本体不动）：**`InlineInput` 一次性 latch 复位**（出处《文件树》案 D1 翻案——两个筛选框收共享件时踩出来的）。`isActive` 本是「挂载即编辑、确认即卸载」的 rename 语义 latch：**常驻**输入框（过滤框）第二次聚焦后，blur 既不进确认分支、退出清理 effect 也不再跑 ⇒ `inputFocus` ＋ `keybindingCapture` 永久卡 `true`，而 `captureActive=true` 会让 `KeybindingRegistry` 吞掉**全部**全局快捷键（`dispatch.ts` `if (_captureActive) return false`）。改法＝聚焦时复位 latch（`setIsActive(true)`），并补回归测试「反复 聚焦→失焦：每轮失焦都恢复全局状态」——把那行删掉，新测试即红。⚠️ 该缺陷在**同族既有用法**上就已存在（设置页「默认打开方式」卡内过滤框，`ManagerView`），本笔一并治好。组件的 props 面一字未增删（纯运行时修复，已发布壳上的插件不必改声明）。
- `@linkdesk/ui` **0.2.53**（2026-10-07，独立发版——共享 UI 包，软件本体不动）：《共享输入框圆角与候选名漏译》案两轴收口。**轴一（圆角）**：共享输入框 `.ldk-inline-input` 基类接回**圆角标尺**（`border-radius: var(--radius-sm)`，与既有 `.ldk-input` 同源）——此前它在整族输入框里**唯一恒直角**；真源是 `app.surfaceRadius`（绝对 px 滑杆，一拉把 `radius-xs/sm/md/lg/xl/2xl` 六档写成同一个值），所以写死一个 px 会**同时断掉滑杆与主题两条路**，本修不写死。**轴二（漏译）**：管理器里那几处**插件声明的显示名**渲染前一律过 `t()`——卡头、竞争区「当前单击打开：X」、两处下拉候选项（含写回时的 `onPick` 标签，英文回执不再带原文）、`lost` 胶囊的「默认：X」插值、`nameOnlyHit` 的「类型名 X」标注；`pluginId`（机器名）⛔ 不翻（无词条时 `t()` 回落原文＝原样）。配套**英文态断言六条**（灌中英词典切 `en`：五处＝译名 ／ id 兜底原样 ／ 缺词条原样），改前删掉任一 `t()` 均不报红的空档就此补上。⛔ 契约面（`uiHint` 词表 14 枚）、数据面、键名、默认值一字未动。
- `@linkdesk/ui` **0.2.55**（2026-10-07，独立发版——共享 UI 包，软件本体不动）：**作者面注释随案归档同步**——`SegmentPreview.css` 里那条路径注释由 `待抉择池/` 改为 `已落地/`（源案「分段预览色块边缘串色」归档收尾那一笔，落在 0.2.54 发布之后）。渲染结果与组件面**一字未变**（新增/删除均为 `//` 行）；抬版本重发是为了让「壳树里的 ui 作者面内容 == 货架基线」保持为真（对货不对号：漂移就该随本版发，哪怕只是一个字符的注释，不许盖账）。

## v0.2.51（2026-10-06）

**快捷键显示与「当前项」标记归一：同一条命令在软件里任何地方都是同一种写法，同一个「当前生效项」都是同一种标记。**

### fix

- ⌨️ **快捷键写法归一**：同一条命令的快捷键此前最多有三种写法——顶部菜单栏 `Ctrl+K Ctrl+T`、左下角齿轮菜单和各处右键菜单 `ctrl+k ctrl+t`（小写原样）、命令面板 `Ctrl+K ctrl+T`（双段键漏改半截）。现在全部走同一个格式化函数：齿轮菜单、标签页／面板标签／侧栏标题右键菜单、设置页与快捷键页的行齿轮、命令面板，键帽写法与顶部菜单栏**逐字相同**；没有绑定快捷键的命令照旧不显示键帽。
- ✅ **「当前项」标记归一**：`Ctrl+K Ctrl+L` 语言选择器此前把当前语言标成右侧灰字「当前」，而主题选择器（`Ctrl+K Ctrl+T`）和面板视图选择器都是在名字左侧打对勾 ✓。现在语言选择器也用左侧对勾标记当前语言——三种选择器同一个标记语言。

## v0.2.50（2026-10-06）

**插件详情页的兼容状态会自己算了：一只已装插件若实际用到了更新版软件才有的组件，详情页如实把它从「正常」改判「不适配」——不再照抄插件声明里手写的数字，被静默崩溃坑到的插件再也骗不了人。**

### 累计摘要（自上一发布版 v0.2.41 起随本版一并出货）

- **0.2.42–0.2.47**：设置页每一行配置补齐「人话名字」（不再裸显英文配置键）；市场详情页点配置项直达设置页对应分组；快捷键录制放开壳自占的键、并新增「清空」状态；「打开方式」从占位变成真选择器。
- **0.2.48**：插件更新撞上「目录被占用」不再卡死——改为暂存、下次启动自动换上；设置页新增「默认打开方式」管理器；「打开方式」选择器转正归壳（卸载来源插件后入口不再消失）；新增「用其他程序打开链接」（协议白名单把关）。
- **0.2.49**：「打开方式」面板统一为居中弹窗（不再按入口分叉）；修复空态那颗「在市场搜索阅读器」点下面板不消失。

### fix

- 🐛 **插件详情页兼容读数会自己算了**：详情页现在按插件**实际用到的组件**核对它需要的软件版本——用到了更新版才有的组件就如实显示「不适配」（并说明先升级软件即可），不再照抄声明里的手写数字显示「正常」。此前设置插件 1.0.35 声明旧版本、实际需要 0.2.48 才有的组件，装在旧软件上整只打不开、页面却显示「正常」——正是这一笔堵住的坑。插件未安装或读不到内容时维持原有判断，不冤枉任何一只插件。
- 📄 **插件作者侧同批升级**：插件构建工具与作者手册已让「要求的软件版本」由工具按插件实际用到的组件自动算出、写错会当场报红并给出修法——新发布的插件从源头不再写错这个数。

## v0.2.49（2026-10-05）

**「打开方式」面板归一——不再按入口分叉：右键入口的「就近弹出／不压暗」态废止，面板一律居中并压暗背景（与编辑器、设置页入口完全同形）；空态那颗「在市场搜索阅读器」点下去，面板也不再赖着不走了。**

### fix

- **面板口径改判：锚定态废止，恒为居中模态**。共享件 `OpenWithPicker` 删掉按 `request.anchor` 分叉的第二形态——面板固定 `inset:0; margin:auto` 居中（高度随内容、上限留 60px 呼吸，顶部标题栏拖拽区因此自然不侵入），遮罩恒为壳既有模态遮罩（`--scrim-dialog` 经 `#ld-scrim-plane`，⛔ 零新 rgba／零毛玻璃）。原先「有锚点 ⇒ 按锚点内联钳制 `left/top`」的 `pos` 计算与两条修饰类（`ldk-openwith--centered` / `ldk-openwith-scrim--clear`）一并删除。用户口径（2026-10-05 实机回报后拍板）：**视觉聚焦 / 形态统一 / 不与周围元素打架 / 不显凌乱**。⛔ 面板从此只有一种形态，不再由「有没有锚点」推断。
- 🔴 **修「在市场搜索阅读器」点下去面板不消失**：空态那一颗按钮走 `searchMarket` 分支时只切了市场、忘了收面板——面板（连同遮罩）压在刚打开的市场之上，切回来时它还停在**过期的空态**。现与 `close` / `openOnce` 同律收面板；`setDefault` 仍**有意留开**（让用户看见默认徽标换到新行）。这是验收期用户实测报出的真遗漏（不在两轮边缘清单内、阶段 8 验收 V1–V7 也没盖住），已补进边缘清单 E41。
- **契约字段保留但不是删除**：`OpenWithRequest.anchor` 标 `@deprecated` 并写明「壳侧不再消费」——`check-api-surface-additive` 禁减已发布面，故保留；新调用方不要再传。回归测试 13 例（组件 7 ＋ 服务 6）钉住，含正控「传 `anchor` 时面板仍无内联定位、遮罩不带透明变体」与「`searchMarket` 发 `icon:selected` **且**收面板」。
- ⛔ **软件本体未发版**——照规矩攒批，随下一次软件本体发版出货。

### 作者轴

- `@linkdesk/ui` **0.2.46**（2026-10-05，独立发版——共享 UI 包，软件本体不动）：`OpenWithPicker` 归一为居中模态（组件＋样式），随包导出面不变、类名净减 2 个。
- `@linkdesk/plugin-sdk` **0.1.83**（2026-10-05，同链独立发版）：随包 `schemas/host-css-names.json`（宿主 CSS 定义集）**减去** `ldk-openwith--centered` 与 `ldk-openwith-scrim--clear` 两个已删类名——作者按清单写样式时不会误判「这名字宿主还认不认」。纯清单删减，不留悬空名。
- `@linkdesk/contracts` **0.1.41**（2026-10-05，同链独立发版）：`OpenWithRequest.anchor` 加 `@deprecated` 说明（类型面一字未删，纯注释），告知作者该字段已无消费方。
- `@linkdesk/plugin-docs` **0.1.68**（2026-10-06，独立发版）：作者手册中英新增「加东西之前——落位三问」，即「这东西该住壳、共享件，还是插件？」的 Q1/Q2/Q3 决策链 ＋ 落位判据表——与壳侧判据 A、`CLAUDE.md` 硬约束 28 同源（⛔ 不再让作者先去踩一遍本案的坑）。
- `@linkdesk/plugin-sdk` **0.1.85**（2026-10-06，同链独立发版）：🔴 **「插件最低壳版本」门禁从硬编常量改为按账本算地板**（「插件最低壳版本门禁」G1＋G2 落地）。随包新增 `schemas/ui-surface.json`——`@linkdesk/ui` 导出面账本，每个导出名 → `since`（首次随哪个**壳版本**提供）；`check-ui-min-app-version` 据此算「地板 = max(基线 ∪ 插件实际静态具名导入名的 `since`)」，声明低于地板 ⇒ 红，账本里没有的名字（拼错 / 私有 API）⇒ 红（fail-closed），报错带地板值 ＋ 越界名 ＋ 它的 `since` ＋ 修法。四形态收名口径、`import type` 豁免、报点 `plugin.json:1` 一字未动；单测 22 例。⛔ 旧常量 `0.2.13` 删除——「声明恰好等于它」正是本案那次事故的形状。
- `create-linkdesk-plugin` **0.1.25**（2026-10-06，独立发版）：模板**首次真消费共享件**（`@linkdesk/ui` 的 `HintTip`）⇒ `plugin.json` 的 `minAppVersion` 默认值由硬编 `0.2.13` 改为**按模板自身导入算出的地板 `0.2.20`**（⛔ 不是「最新壳版本」）。`build` / `publish` 在**产包前**接同一条判据（`lint` 保持 WARN 档、永不 fail ⇒ 断言必须落在产包路径上，⛔ 没有第二个地板算点）。⚠️ 反面提醒同笔写进模板 README：依赖写 `latest` 时，**「lint 跑过了」≠「声明对了」**。
- `@linkdesk/plugin-docs` **0.1.70**（2026-10-06，同链独立发版）：作者手册中英三条腿同笔——`04-插件分发格式` §minAppVersion（主战场：低于它是**整只插件被拒载**、它不是「你测过的壳」而是「你实际用到的东西」、三条坑——静态导入**无局部降级**／默认 `dev` 测不出／`dev --real` 是单向的）＋ `19-组件速查 §2.1`（`since` 表随壳仓账本生成，⛔ 手改会被 `npm run check` 打回）＋ `06-plugin.json规范`（字段详解：语义 / 怎么定 / 被哪条腿判 / ⛔ 无豁免出口）。

### 内部

- **「能力落位」从口头判据变成门禁**（纠正案 第 5.5 波 · 阶段 9）。判据 A（消费宿主声明的控件／动作必须住壳或 `@linkdesk/ui` 共享件）此前只在文档里，本案的 bug 正是它没被机械拦住 ⇒ 新增**六条腿**并全部挂进 `npm run check`（各带 `--self-test`，合计 91 例负控）：`check-no-foreign-command-ids`（跨仓命令 id 硬编码）· `check-host-capability-placement`（宿主声明消费方住错层）· `check-menu-items-executable`（菜单项指向的命令无人认领／恒空转）· `check-duplicate-capability`（同一能力的第二份实现，黄灯只报）· `check-shell-command-constants`（壳常量与 SDK 字面量对账）· `check-shared-components-zero-shell-deps`（共享件反向依赖壳内部模块）。🔴 三条腿按 **pre-4.5 的树**跑红自证（壳域 24 处 ＋ settings 1 处 ＋ editor 1 处跨仓命令 id；`OpenWithPanel.tsx` 消费宿主声明；editor 菜单 7/7 指向无人认领的命令），现行树全绿。制度层同笔落地：`新能力设计流程.md` §十 ＋ `CLAUDE.md` 硬约束 28 ＋ `AGENTS.md` 红线速记 ＋ 作者手册中英「落位三问」。
- **空转命令在 dev 构建下改报错**（上面第 3 条腿的运行期半条）：`CommandRegistry` 对「被菜单／键位／命令面板引用却没人注册」的命令，此前一律 `console.warn`；现按 `NODE_ENV === "development"` 分叉——dev 下 `console.error` 并点明「指向了没人认领的命令」（**生产分支字面一字不变**）。静态扫描判不干净的**动态注册**命令靠这条在开发期立刻露头；测试 +5 例。
- 🔴 **「插件最低壳版本门禁」G1 账本入链**（`scripts/ui-surface.json` 由「裸名字数组」升级为四栏「导出名 → `since`」）：「某个 `@linkdesk/ui` 导出首次随哪个**壳版本**提供」不再靠人记 —— 生成器从 git 历史**机械回溯**（`git tag --contains <该导出首次出现的提交>` 里版本号最小的发版 tag；尚未发版 ⇒ 当时的 dev 号，并断言它大于最新发版），读数为 `0.2.13 ×34`（vendor 起点）· `0.2.20`（HintTip）· `0.2.22` · `0.2.40 ×19` · `0.2.48`。⚠️ **tag 优先 ≠ 提交版本号**：`0.2.12/0.2.19/0.2.21/0.2.38` 都是 dev 号，只按提交号打戳 = 假地板。同一份数据**三处投影**（工作区账本 / 随 SDK 下发的 `schemas/ui-surface.json` / `19` 文档里那张 since 表），由 `gen-ui-surface --check` 对账 ⇒ 三处都不许手改、也不会互相漂移；`check-ui-surface-additive` 同笔新增「账本完整性」腿（缺一个 `since` 即红，判据本体 `ledgerGaps`）。⛔ 软件本体未发版（本笔只动 SDK / 脚手架 / 作者文档三个包）。

## v0.2.48（2026-10-05）

**插件更新撞上「目录被占用」不再是死路：替换不了的更新改成暂存，下次启动自动换上——dev 轨道更新插件从此不用借安装版验证；「默认打开方式」也在设置页里长出了自己的管理器（住设置插件仓，随其仓发版）；「打开方式」选择器同时转正归壳（共享件 ＋ 壳命令），卸载 file-tree 后入口不再跟着消失。**

### feat

- **「默认打开方式」补上批量写口**：`fileAssociation.setDefaultBulk(exts, pluginId|null)` 与单类写口同一实现——一次读改写、一次 `config:changed` 广播（⛔ 不是 N 次写，E31 双向同步靠这条），`pluginId: null` = 逐类恢复自动；归一化/去重/非法跳过与单类写口共用纯函数 `applyDefaultBulkOverride`（单测 4 例钉住）。契约 `fileAssociation` 面 3 方法扩为 4（`@linkdesk/contracts` 0.1.38 已发 npm）。
- **设置页导航多出「默认打开方式」组**：壳侧在自有 pseudo pluginId `file-associations` 下声明一个配置组（导航项由此出现），组内唯一键＝既有覆盖表键 `workbench.fileAssociations`，带新控件提示 `uiHint: "fileAssociationsManager"`——该**整组**的渲染交给设置插件做自定义视图。🔴 **D1「该键不注册进设置页」的原意保住**：键带自定义提示 ⇒ 泛型对象编辑器永不渲染它，管理器仍是唯一 UI、覆盖表仍是同一处真相源（第三方设置插件不认识该提示时按既有降级契约只读展示）。控件提示词表收第 14 枚，三处同笔（contracts 类型 ∪ `@linkdesk/ui` 数组 ∪ 四份 `plugin.schema` 描述），轻门禁守同步。
- **「打开方式」选择器转正归壳（纠正案 4.5）**：面板从 file-tree 插件搬进壳共享件 `@linkdesk/ui` 的 `OpenWithPicker`，唯一调用面 = **壳命令** `workbench.action.openWith`（`SHELL_COMMANDS.openWith`，SDK 出 `openWith()` helper）。原 id `file-tree.openWith` 属「住错层」——它消费的全是宿主声明（插件清单／文件关联声明／覆盖表），按判据 A 必须住在声明方与渲染方都够得着的地方。🔴 **命门**：卸载或停用 file-tree 后，设置页「打开方式…（.ext）」入口与编辑器二进制提示条那颗按钮**照样在**（旧行为是一并消失）。面板口径照设计图：居中弹出 + 复用壳既有模态遮罩（`#ld-scrim-plane` ＋ 令牌 `--scrim-dialog`，⛔ 零新 rgba／零毛玻璃）；右键入口传 `anchor` 则就近弹出、**无遮罩**但有透明点击层（点击外部收起）。单实例语义 = 后到者替换。🔴 **本节这段读法已被 v0.2.49 改判作废**（锚定态废止 ⇒ 右键入口同样居中＋压暗，`anchor` 被忽略）——两版同批未发，以 v0.2.49 为准。
- **`@linkdesk/contracts` 新公开面** `OpenWithRequest` / `OpenWithHandler`（`openWith` 命令的入参/出参形状）——数据形状只此一份，共享件与 SDK 都只再导出，⛔ 不另立副本。
- **受控 `shell.openExternal` 立起（T4）**：插件面新增 `window.linkdesk.shell.openExternal(url)`——把 URL 交给系统默认程序（浏览器／邮件客户端／已注册协议的桌面程序）。**闸门 = 协议白名单**（`http:`/`https:`/`mailto:` ＋ 常量登记的 `vscode:`；`file:`/`javascript:`/`data:` 明确拒绝），单一真相源在 `electron/windows/external-links.ts` 的 `OPEN_EXTERNAL_PROTOCOLS`，与既有的 `window.open` 外链路由**共用同一条判据**（⛔ 不再有两份名单）；清单同笔进宿主保留面账新家族 `externalProtocols`（账 version 4）。被拒时 Promise **reject**（不静默）。这是「以 VS Code 打开」那类贡献点的地基。
- ⛔ **软件本体未发版**——照规矩攒批，随下一次软件本体发版出货；管理器 UI 住设置插件仓，随其仓发版（发版链见下方「作者轴」）。

### fix

- **dev 轨道更新插件的必死局根治**：开发模式（Vite）从插件目录**现场服务**代码，常驻视图（文件树这类 keep-alive 侧栏）把目录句柄一直捏着——`plugins:commit-update` 的原子替换（`target→.bak→staged→target`）在第一次 rename 那步稳定失败，此前的重试退避（0/250/700/1500/2500ms）救不了（占用是持续的，不是瞬时的），用户只能杀掉占用进程重试或改走安装版打包验证。现在：rename 仍 busy ⇒ 主进程**不报错**，暂存目录原样保留，返回 `deferred: true`；壳如实提示「{{name}} 的更新（{{to}}）已就绪——当前版本目录被占用，重启 LinkDesk 后自动替换」并给「立即重启」按钮。**下次启动**时 `commitPendingStagedUpdates()` 在「中断恢复复原 .bak」之后、「过期暂存清理」之前补完替换（三关校验：清单可读且 pluginId 一致、目标在场、版本方向正确），文件换好后照常走账本更新与三表重扫。
- **磁盘全程安全**：defer 发生时旧版目录**未动**、暂存原样（不是半个插件）；启动补提交失败才落回既有清理，旧版在位不影响使用。契约 `plugins.packageCommitUpdate` 返回体新增可选 `deferred` 字段（`@linkdesk/contracts` 0.1.37 已发 npm；旧调用方零影响），`@linkdesk/plugin-sdk` 0.1.76 同链重发（速查表随契约重生）；新提示串走 lang-defaults 外仓链（1.0.55 已发）。单测 8 例钉住（含 `process.chdir` 造真 EBUSY 的慢例、boot 三关校验、`.bak` 预复原）。
- **面板行名的语义正名（C1.8）**：行/下拉主标签取**插件名**（`manifest.name ?? pluginId`），文件类型名（声明里的 `displayName`，如 `.rs → "Rust"`）另存 `typeLabel` 字段——此前两者混用，`.rs` 那一行显示成 "Rust"（像文件名不像插件名）。只读面 `fileAssociation.listHandlersFor` 的行因此多一个 `title` 字段（`@linkdesk/contracts` 0.1.39）；设置页下拉与搜索过滤一并改吃 `title`。
- **面板行图标不再是清一色白纸（C1.9）**：旧面板在插件侧读 `plugins.listAll`——那是**只有壳 preload 有**的只读面，可选链 `?.()` 静默失败 ⇒ 每行都渲染成空白纸。改由壳侧装配，图标走共享 helper `pickIdentityArt()`（与设置页／标签栏同源），并顺手删掉 file-tree 里那份私有图标兜底。
- **「打开方式…（.ext）」入口不再硬编码宿主命令 id**：设置插件改走 `SHELL_COMMANDS.openWith` 常量（门禁 R1 红线），齿轮项文案按用户拍板**方案 A**：`打开方式…（.{{ext}}）`，载荷走 `commandArgs: [{ ext }]`（右键菜单的载荷律：`args = [...commandArgs, context]`）。
- **齿轮「复制插件 ID」补上失败态**：剪贴板面缺失 ⇒ 警示 toast；写入抛错 ⇒ 错误 toast 带原因（原来两处都静默）。

### 作者轴

- `@linkdesk/ui` **0.2.41**（2026-10-05，独立发版——共享 UI 包，软件本体不动）：新增共享件 `PluginCard`——「按插件浏览」的插件卡（卡头身份行／受控展开／齿轮菜单／停用态；图标消费现成 `PluginIcon`，零新造图标链）。卡只到「卡」为止，扩展名行清单不进共享包（那是文件关联管理器的本地词汇）。首消费方 = 设置插件管理器（下一阶段接线）；导出面只增不改。
- `@linkdesk/plugin-sdk` **0.1.77**（2026-10-05，同链独立发版）：随包 `schemas/host-css-names.json`（宿主 CSS 定义集）收录 `PluginCard` 新增的 17 个 `ldk-plugin-card-*` 类名——作者按类名清单写样式时不会漏判「这名字宿主认不认」。纯清单追加。
- `@linkdesk/contracts` **0.1.38**（2026-10-05，同链独立发版）：`fileAssociation` 面加第 4 个方法 `setDefaultBulk`（批量写口，同 `setDefault` 的单写者语义）；`SettingsUiHint` 联合加第 14 枚 `fileAssociationsManager`。
- `@linkdesk/ui` **0.2.42**（2026-10-05，同链独立发版）：控件提示词表 `SETTINGS_UI_HINTS` 收第 14 枚 `fileAssociationsManager`（词表三处同笔的另一半）；文件头注明它与 `SettingsUiHint` 一一对应。**0.2.43** 紧随：词表单测的条数断言 13→14（`0.2.42` 漏改，作者面哈希把它算作漂移）。
- `@linkdesk/plugin-sdk` **0.1.78**（2026-10-05，同链独立发版）：dev-host mock 随契约重生（278 桩）＋随包 `schemas/host-reserved.json` 收第 4 枚 pseudo pluginId `file-associations`（宿主保留账本三份同笔）。纯派生面重生成；**0.1.79** 紧随补正随包速查表——`README.md` 的计数行（47 命名空间 / **259** 方法）与 `fileAssociation` 行，`0.1.78` 只手工改了行、漏了计数（重生成器抓出来的）。
- `@linkdesk/plugin-docs` **0.1.63**（2026-10-05，同链独立发版）：`docs/zh/plugin.schema.json` 的「Known hints」描述同步到 14 枚；**0.1.64** 紧随补正 `16-命名规范` 两棵树（宿主伪 pluginId 表加 `file-associations`——新增分组会以宿主身份出现在设置页导航里，作者必须读得到）。
- `@linkdesk/contracts` **0.1.39**（2026-10-05，纠正案 4.5 同链）：新增 `OpenWithRequest` / `OpenWithHandler`（「打开方式」命令的入参/出参形状）；`fileAssociation.listHandlersFor` 行加 `title` 字段（**插件名**，与 `displayName`＝**文件类型名**分开）。类型面只增不改。
- `@linkdesk/plugin-sdk` **0.1.80**（2026-10-05，同链独立发版）：新增 `SHELL_COMMANDS` 常量表（宿主命令 id 的正典，首枚 `openWith`）＋ `openWith()` helper——插件从此不必硬编码宿主命令 id；随包 `schemas/host-css-names.json` 收录共享件 `OpenWithPicker` 的类名。
- `@linkdesk/ui` **0.2.45**（2026-10-05，同链独立发版）：新增共享件 `OpenWithPicker`（＋ `OpenWithPickerProps` 与类型再导出）——纯 props in / events out，数据由壳命令装配后喂入。
- `@linkdesk/plugin-docs` **0.1.65**（2026-10-05，同链独立发版）：六组作者文档同笔更新（菜单贡献点「载荷：commandArgs vs context」、共享件菜单载荷分两段、命令化规范「⛔ 不硬编码宿主命令 id」、`plugin.json` 的 `extension`/`displayName` 语义、组件速查 `OpenWithPicker` 行）。
- `@linkdesk/plugin-sdk` **0.1.81**（2026-10-05，同链独立发版）：宿主命令面改走**子路径** `@linkdesk/plugin-sdk/shell-commands`（新增 exports 项），`SHELL_COMMANDS` / `openWith()` **不再从根 barrel 出**。为什么：根 barrel re-export `vite-config.js`（静态 import `vite` / `@vitejs/plugin-react`），插件源码一旦从根 barrel 取值，**整条构建链会被打进插件 zip**——实测 Windows 上直接红（rollup 的 node-entry 要解析仅 macOS 有的 `fsevents`）。子路径只出「一个常量对象 ＋ 一个 helper」，零重依赖。**本版是 0.1.80 的更正**：照 0.1.80 的文档从根 barrel 取值的插件 build 不过。
- `@linkdesk/plugin-docs` **0.1.66**（2026-10-05，同链独立发版）：`21-命令化规范` 中英同笔改 `import { SHELL_COMMANDS, openWith } from "@linkdesk/plugin-sdk/shell-commands"`（上一条的文档面——照根 barrel 写法会让插件 build 红）。
- `@linkdesk/contracts` **0.1.40**（2026-10-05，本案 T4 同链独立发版）：`shell` 面加第 7 个方法 `openExternal(url)`——受控外链（插件请求宿主把 URL 交系统默认程序打开）。类型面只增不改。
- `@linkdesk/plugin-sdk` **0.1.82**（2026-10-05，同链独立发版）：随包 `schemas/host-reserved.json` 收新家族 `externalProtocols`（受控 openExternal 的协议白名单，账 version 3→4）＋ dev-host mock 随契约重生（279 桩）；`README.md` 速查表随契约重生（47 命名空间 / **260** 方法）。纯清单追加。
- `@linkdesk/plugin-docs` **0.1.67**（2026-10-05，同链独立发版）：`01-插件API契约` 中英同笔加「外部链接」段（`shell.openExternal` 四协议白名单、拒 `file:`/`javascript:`/`data:`、`window.open` 已被壳 deny）＋ `16-命名规范` 中英同笔加「受控 openExternal 协议白名单」行。

- ⛔ **软件本体未发版**——照规矩攒批，随下一次软件本体发版出货。

## v0.2.47（2026-10-05）

**「打开方式」从占位变成真选择器：装了多只阅读器，谁打开、默认归谁，第一次有了用户说了算的入口。**

### feat

- **解析一处真相源（T2.2）**：`getPluginFor` 升级为覆盖表感知的完整解析（用户覆盖表 → 声明表激活序优先 → 角色兜底）——文件树单击、搜索双击、OS 关联 intake 三入口同吃一条主进程通道，此前「树里查不到落编辑器、搜索查不到静默不打开」的行为分叉就地消灭。新增只读面 `fileAssociation.listHandlersFor(ext)`（列全部声明者＋当前默认标记）与写面 `fileAssociation.setDefault(ext, pluginId|null)`（覆盖表唯一写口，null = 恢复自动；代理到壳 ConfigurationService 单写者，写后 config:changed 全端广播）。
- **用户覆盖表（D1）**：settings.json 平键 `workbench.fileAssociations`（`{".pdf":"pdf-reader-x"}`）——不注册进设置页（管理器/选择器才是它的 UI）；点击计数与自动学习没有做（默认只来自用户显式动作）。
- **第二只装上不静默漂移（E1/E2/D7）**：主进程在注册关联时检测「同一扩展名的第二竞争者」，经新推送 `fileAssociation:secondContender` 广播，壳在启动完成后弹一次提示（会话内一次，启动期已并存的多家不打扰）。新增壳侧通知串两条（中英腿走 lang-defaults 外仓链）。
- 契约 `fileAssociation` 面由 1 方法扩为 3（`@linkdesk/contracts` 0.1.36 / `@linkdesk/plugin-sdk` 0.1.75 已随链发 npm）；命名空间矩阵 177→180 通道；AI 手册命令索引随笔重生；`FileAssociationService` 单测扩至 19 例（覆盖 E6/E7/E22/E25 与选择器只读面）。⛔ **软件本体未发版**——照规矩攒批；选择器 UI 在 file-tree 插件侧（随其仓发版）。

## v0.2.46（2026-10-05）

**快捷键多了第三种状态：清空——这条命令干脆不要键。此前只有「改绑」与「恢复为默认」，而后者对作者声明过键的命令只是回退，清不掉。**

### feat

- **「恢复为默认」与「清空」是两件事，此前只有前一件**：重置只删掉你的覆盖，内置/插件声明过的那个键会立刻顶回来（每次启动都会重新声明）——想让一条命令彻底无键，此前连手工改 `keybindings.json` 都做不到（那个文件只能表达「加一条/覆盖一条」，没有「不要」的写法）。壳侧新增 `clearKeybindingForCommand`：删掉该命令现存**全部**绑定，并把命令记进**抑制名册**，此后内置/插件再声明也一律不落地 ⇒ **重启后仍然无键**。三条解除路径都在：用户重新给它绑定、点「恢复为默认」、或删掉/清空 `keybindings.json`（抑制态随用户态一起清，⛔ 不留「永远无键」的死状态）。
- **落盘形状**：`keybindings.json` 里就是一条 `{ "command": "…", "key": "" }`（空 `key` ＝ 清空标记）——与 VS Code 的负命令（`"-command"`）同义，手工编辑等价。
- 快捷键页的齿轮菜单会多出「清空快捷键」一项（需 settings 插件 1.0.34+），门控 = 本行有绑定 **且** 壳支持本能力（旧壳上不出现该项，不留点了没反应的死项）。
- ⛔ **软件本体未发版**——照规矩攒批，随下一次软件本体发版出货；出厂 settings 插件同批追新。

## v0.2.45（2026-10-05）

**在设置页录制快捷键时，壳自己已经占用的键终于能录进去了——主进程的直达通道在录制期间放行。**

### fix

- **录制组合键时，凡是壳已占用的键（`ctrl+k` 这类内置双段首键）怎么按都录不上**：录制器本身没毛病——它起录制时确实把「捕获中」的旗子举起来了，但那面旗子只活在壳渲染进程里，而**真正吞键的是主进程**（`before-input-event` 路由查到 keyCache 命中就 `preventDefault()`），于是键根本没被送进池 WebView，录制器一次都收不到（用户实机表现：「第一个 `ctrl+k` 怎么都按不上去」，而壳没占用的 `ctrl+s` 一按就进）。修法：主进程按 `webContents.id` 记「键盘直通」，由**既有的** `IPC.plugins.call('setKeybindingCaptureActive')` 代理信号驱动——直通期间该视图的键一律放行，不查表、不 `preventDefault`、不进 chord 状态机；零新通道、零新账本、插件侧无需适配。三条卫生条款同笔落地：进入直通先清已挂起的 chord（否则上一次的 `ctrl+k` 会把录制者的第一个键当第二键吞掉）、视图 `destroyed` 与宿主窗 `blur` 两个清理点摘标志、逐视图隔离（多窗/多池互不放开）。新增单测 `electron/windows/keyboard-router.test.ts` 五例钉住（放行 / 清 chord / 两个清理点 / 逐视图隔离 / 非录制态回归）。⛔ **软件本体未发版**——照规矩攒批，随下一次软件本体发版出货。

## v0.2.44（2026-10-04）

**市场详情页点配置项，终于真的跳到设置页的对应分组了——两处根因一次修掉；插件更新撞上文件占用也不必靠手点。**

### fix

- **市场 → 设置 的跳转参数此前在「池→壳」命令桥上被吃掉一个槽位**：池侧 `executeCommand` 走壳 IPC 兜底时把调用方原始实参直接铺进桥，而壳桥契约是 `(commandId, token, ...realArgs)` ⇒ `core.openSettings` 的 `{pluginId, scrollTo}` 落进 `CancellationToken` 槽被静默丢弃，用户实机表现即「点了不跳类别」（连带让作者面具名实参展开一并失效）。修法：桥侧统一补 `undefined` 占位，两种调用形（插件作者形／池内形）归一成同一契约；同笔补回归单测（`electron/preload-pool/commands.test.ts`，7 例）。
- **设置页已经开着时，任何「跳配置项」反而会把面板关掉**：面板 reveal 是**身份开关键**（同 viewId 再 reveal = toggle-close），而导航请求走同一条链 ⇒ 设置页处于默认形态（悬浮面板）时，从市场点配置项 = 关掉用户眼前的设置页。修法：`core.openSettings` 带 `pluginId`／`scrollTo` 时按**导航意图**处理——面板若已是本套设置页就不再 reveal（分组与滚动请求照常发出）；裸调（齿轮／命令面板／Ctrl+,）的开关语义一字未动。
- **插件更新时旧版本目录被占用，直接报 EPERM 失败**：Windows 上目录内某个文件被别的进程持着句柄时 `fs.rename` 出 EPERM（实测：目录被 `fs.watch` 不影响、目录是 CWD 报 EBUSY——只有文件句柄这条会出）。改为**退避重试**（0／250／700／1500／2500ms），仍失败才给可执行提示（说清关掉谁）；其余错误码立刻上抛，重试不掩盖真问题。

### feat

- **`app.language`／`app.menuStyle` 补上枚举显示名**：此前下拉裸显 `zh`／`titlebar` 这类英文值（壳红门禁只判 `title`，壳侧枚举显示名这一族本无判据）。D7 枚举缺口至此在壳侧清零——英译随 **lang-defaults 1.0.53**（`中文→Chinese`／`标题栏→Title Bar`／`汉堡菜单→Hamburger Menu`／`两者都显示→Both`）同笔发出。

### 文档

- 作者面两树（`docs/03-plugin-authoring/**` ＋ `docs/03-插件制造/**`）的 03／06／20 三篇补 `title` 字段与**对象态** `enumDescriptions` 写法＋黄灯→v1 升红预告；`@linkdesk/plugin-docs` **0.1.60** 已发 npm。
- 本案档案随笔：01 层 6 的「复现 → 二分 → 修法」三段记录、02 E23／E24、03 表尾缺口状态、04 阶段 6／7 打勾。

### 内部

- **lang-defaults 1.0.53**：补 4 条枚举显示名英译（纯追加 716 → 720 键）＋随包出厂种子与官方目录同步——⚠️ 这 4 条译名**不能留到「下次自然发布」**：`audit-i18n --strict` 对新增 `t()` 串的缺译判红，而壳侧译名唯一住点就在这只仓（本地无兜底）。
- 随包种子 `sync:bundled --latest` 拉齐（lang-defaults 1.0.53／settings 1.0.31／marketplace 1.1.10／file-tree 1.0.25／editor 1.0.18）。
- 本条仍是**攒批**：软件本体不发版（走 dev 测）；插件版与 npm 包版照常。

## v0.2.43（2026-10-04）

**设置页「通用」组最后 7 行的名字补齐——设置页不再有任何一行裸显英文配置键。**

### feat

- **配置项短名补全**：`src/App/startup.ts` 通用组 7 条配置项逐条补上 `title`——界面节「显示语言 / 菜单栏样式 / 悬停提示 / 窗口缩放级别」＋系统集成节「文件右键菜单 / 文件夹右键菜单 / 文件关联」（`app.language` 的行名取「显示语言」不取「界面语言」，因后者与本行说明同字、行名与副文本会重复成一行废话）。英文界面走语言包译名（lang-defaults 1.0.52）。至此壳自带配置声明 **48 条**条条有行名。
- **壳红门禁的普查域相应扩面**：`check-config-titles` 把 `startup.ts` 并入必查五文件、射程加 `window.zoomLevel` 一类键；此前每次跑都会打一行「该文件声明了壳配置却不在普查域」的提醒，现按公共面决策正式并入（自测补 2 例，共 15 例）。

### 内部

- lang-defaults 1.0.52：补 7 条译名（纯追加 709 → 716 键）＋随包出厂种子与官方目录同步。
- 本条仍是**攒批**：软件本体不发版（走 dev 测），插件版与 npm 包版照常。

## v0.2.42（2026-10-04）

**设置页的每一行都有了自己的「人话名字」——不再到处裸显英文配置键。**

### feat

- **配置项短名（行级显示名）**：设置页与市场功能页的行名改取配置项声明的 `title`。壳自带设置页的 41 条配置项（外观 24 · AI 接入 14 · 更新 2 · 存储 1）已逐条补上中文短名；英文界面下走语言包译名。第三方插件未声明 `title` 时**回退显示配置键**——存量插件零影响，导出面只加不删。
- **齿轮菜单新增「复制设置名称」**：把该设置项的**当前界面语言**短名复制到剪贴板（与「复制设置 ID」复制的配置键相区分）。没有短名的行不出现这一项。
- **作者面新增门禁（插件侧黄灯腿）**：壳自带的那四份配置声明必须逐条给 `title`，缺一条判红；同一套判据以 `@linkdesk/plugin-sdk/check-config-titles` 随 `sync:plugin-ci` 铺给官方各仓与脚手架模板，内测期列单不拦（v1 统一切红）。

### 内部

- 宿主公开 context key 增记 `settingHasTitle`（齿轮项门控用），三份账本（脚本账 / SDK 副本 / 运行时模块）同步，作者面文档两棵补行。

## v0.2.41（2026-10-04）

**修一条只在安装版能看见的问题：左下角的齿轮图标不见了（开发版正常）。**

### fix

- **安装版的左下角齿轮回来了**：上一版把图标栏的图片型图标改成「按主题文字色着色的遮罩」之后，图标地址在**打包路径**下被解析错了基准——壳自带的那颗齿轮是唯一用相对地址的图标，打包后它被拼成了并不存在的位置，遮罩取不到图，于是整块不画（**按钮还在、也点得动，只是看不见**）。开发版把样式内联在页面里、基准恰好是对的，所以这个问题**只在安装版露头**。现在写进遮罩前先把地址补成绝对；插件自带图标用的绝对地址（`linkdesk://…`）一字未动。

## v0.2.40（2026-10-04）

**把攒了一段时间的几批改动一起发出：主题下的可读性与设置页的排布都重做了一轮，几个控件在直角与大圆角下的形状问题一并收干净。** 图标栏不再是「除了聚焦那一个，其余几乎都看不清」；设置页里本该同排的按钮与读数、只说了一半的旋钮说明、以及认不出的控件类型的降级方式都改了；左下齿轮的右键菜单贴近窗口底边时也不再被裁掉一圈边框。

### feat

- **设置页的读数与按钮可以同排一行**：此前一行只放得下一个控件，于是开关与它的实时读数、或「打开缓存目录」按钮与它读的路径只能各占一行。现在只读读数与伴生按钮可与任意主控件同排——AI 接入那一组的四个开关各自并上实时读数（该组从 18 行收到 14 行），存储组的「打开缓存目录」与只读路径并回一行。
- **一键换回内置设置页**：命令面板新增「回退内置设置页」，把设置槽交回软件内置的那一套、并保持到重启之后；没有插件声明要接管设置页时会明确给出结论，而不是静默失败。
- **存储组新增两行**：只读显示当前的缓存目录，旁边一个按钮直接在系统文件管理器里打开它。
- **滑杆带单位与加减步进**：滑杆可显示「当前值＋单位」，并在轨道两侧常驻 −/＋ 细调按钮（到边界自动置灰）。这是滑杆组件自带的能力——插件声明即显，不声明则与从前完全一致。

### fix

- **图标栏墨色跟着主题走**：非激活图标此前是一个与主题无关的写死中灰，压在照片上时几乎与底色同色——「除了聚焦那个，别的都看不清」不是错觉。现在墨色由主题文字色派生（静止 78%、悬停 92%、激活 100%），切换深浅主题或改文字极性时自动跟着翻。
- **挂背景图时给图标加一圈反向光晕**：由主题引擎按墨色明暗自动选边（亮墨配暗晕、暗墨配亮晕），只在背景图真正显示时出现。
- **光晕的明暗改按实际生效的墨色判定**：自定义外观／混搭配色下，主题声明的深浅可能与实际墨色不同源，此前会判反方向（深墨配深晕，等于没加）；现在改读真正生效的文字色亮度，引擎算不出颜色时回落到原判据、行为与上一版一致。
- **图标按自身形状取色**：图片型图标保持原比例、非方形图标不再被拉伸变形；彩色 emoji 只随光晕、不被压成单色；悬停换的是墨色本身，亮底上也看得见。
- **数字步进件（两侧带加减的输入框）外形重做**：此前直角档下三段各带一道边框、读成三个不连着的方块，大圆角档下外侧按钮被钳成半圆、中间字段变胶囊；现在边框／圆角／高度只写在外框上，内部三段由外框圆角裁出，单位也从缝里搬进值格。
- **状态栏右端三件不再顶在圆角上**：语言／主题／通知三件从吃满栏高的方块收成 18px 药片，栏的内边距改为按真实圆角让位（直角档与原来一致）。
- **提示条气泡的尾巴在玻璃面板上不再露出直角**：改半菱裁剪，并让尾巴自带与气泡同源的磨砂。
- **设置页几条旋钮的说明文字讲清了「谁管谁」**：两个都叫「玻璃不透明度」的旋钮、两把都管圆角的滑杆、方向相反的两行不透明度，各自的说明文字现在自己讲明白。仅文案，零行为变化。
- **认不出的控件类型不再退化成可编辑文本框**：插件设置里出现未知控件提示时改为只读显示并说明，避免把 `__none__` 这类内部值直接暴露成可编辑内容。
- **只读读数拆开三种状态**：关掉 AI 接入之后，那一行的读数不再假报「运行中」。
- **左下齿轮的右键菜单贴底不再被裁**：菜单向下打开时，底边的边框与圆角此前会落到窗口外几像素；现在钳制按真实布局尺寸计算，四周留等宽余量。
- **新建插件工程的样式模板修正一处颜色变量**：模板里标题与按钮写的变量宿主从未定义，写错名字不报错、只让文字静默变透明；现改为宿主真正提供的那个。

### 说明

- **新增两枚受管外观变量**：图标墨色阶梯 `--icon-ink` 与图标反向光晕 `--icon-glow` 进入主题引擎的广播令牌表；作者侧预览宿主的兜底表同步更新，预览里看到的与真机一致。
- **随包的基础插件已同步到各自最新版**：编辑器、文件树、设置页、插件市场、语言包、内置主题一并追新（含本轮各条文案的译名）。
- **插件作者注意**：本版的共享 UI、SDK、契约与离线文档已同步发布（含滑杆的步进与单位、数字步进件外形、右键菜单钳制，以及本轮新增的 schema 字段与宿主 CSS 清单），第三方插件更新到最新版即可获得同一批修复。

## v0.2.39（2026-10-04）

**修掉图标反向光晕在最需要它的那一档判反了方向。** 上一版给压在照片上的图标加了一圈反向光晕，但判「该配暗晕还是亮晕」读的是**主题声明的深浅**；而自定义外观／混搭配色下，实际生效的图标墨色可能来自另一套配色——两者不一致时，光晕会**与墨色同向**（深墨配深晕、浅墨配浅晕），等于没加。照片最暗处正是这种情况：墨色与底色已近乎同色，唯一能救的那圈晕还发错了边。

### fix

- **光晕的明暗判据改读真正生效的图标墨色**：改为按当前实际生效的**文字色亮度**定明暗（分界取黑白对比相等的交叉点），主题声明与实际配色不同源时不再判反。墨色是引擎无法算出颜色的写法（如 `color-mix()`）时**回落到原判据**，行为与上一版逐字一致、零倒退。

## v0.2.38（2026-10-03）

**修掉图标栏压在照片背景上的看不清。** 图标栏的非激活图标一直是同一个写死的中灰，垫上照片时它与底色的对比度只有 **1.01**（1.0 即完全同色）——「除了当前那个，别的都看不见」不是错觉。这一版把图标墨色并回主题的文字极性轨道（静止 78%、悬停 92%、激活 100%，全部由当前主题的文字色派生），并在一张背景图真正显示时给图标加一圈**反向光晕**（亮墨配暗晕、暗墨配亮晕），照片半明半暗也能勾出形状。

同批还有两处圆角与玻璃面的小修：状态栏右端三件的圆角适配、提示条气泡尾巴的玻璃接缝（详见下方 fix）。

### fix

- **图标栏墨色跟着主题走**：此前图标走一套写死的反相滤镜，深浅两个分支都落在中灰、且与主题毫无关系；现在改为由主题文字色派生的三级阶梯，切换深浅主题或显式改「文字极性」时图标会自动跟着翻。
- **挂背景图时自动加一圈反向光晕**：光晕由主题引擎按墨色明暗自动选边，**只在背景图真正显示时出现**——纯色面板主题与今天零差异（不挂图就不加晕）。
- **图标改为按自身形状取色**：图片型图标原先只能整体反相（拿不到颜色），现按图标形状裁出颜色层，非方形的图标不再被拉伸变形。
- **悬停反馈真的看得见了**：此前悬停只是把同一个灰的不透明度从 55% 提到 85%，亮底上完全看不出来；现在悬停换的是墨色本身。
- **彩色 emoji 图标不受影响**：只随光晕，不被压成单色。
- **状态栏右端三件不再顶在圆角上**：圆角一开，右侧的语言 / 主题 / 通知三件是吃满栏高的方块（22/22），直边抵住栏的弧线、读感也偏大。现在它们收成栏内 **18px 的药片**（上下各留 2px、横向宽度不动），栏的内边距也不再写死 8px，而是**按真实圆角让位**（上限取栏半高；半径 0 的直角档与原样一致）。
- **提示条气泡的尾巴在玻璃面板上不再露出直角**：气泡尾巴原先是矩形的直角边，压在磨砂玻璃面板上会透出一条生硬的分界；现在改**半菱裁剪**，并让尾巴自带与气泡同源的磨砂，接缝看不出来。
- **设置页几条旋钮的说明文字讲清了「谁管谁」**：两个都叫「玻璃不透明度」的旋钮（主题自带的玻璃材质厚薄 vs 用户调的玻璃面合成比例）、两把都管圆角的滑杆（组件圆角 vs 分区圆角）、以及相邻两行方向相反的「背景图不透明度」（1 = 原图）与「遮罩明暗」（1 = 全黑）——这些此前只能从代码里看出来，现在各自的说明文字自己讲明白。**只改文案，零行为变化**；配套把外部语言包 `lang-defaults` 发到 1.0.45（同步这五条的英文译名，否则英文界面会退回显示中文原文）。

### 说明

- **新增一枚受管 token `--icon-glow`**（图标反向光晕滤镜串），由主题引擎在每次应用主题时合成并随既有通道广播到各窗口；主题没挂背景图时其值为 `none`。
- **作者侧 dev 预览宿主同步**：兜底 token 表跟随壳更新（新增 `--icon-ink` 三级阶梯，移除两条作废的图标反相滤镜变量），保证作者在预览里看到的与真机一致。

## v0.2.37（2026-10-03）

**装一张「外观 token 全链对账」的机械网，并修掉脚手架模板里一处悬空颜色变量。** 本版**零产品代码**：外观变量写错名字不报错、只是静默失效（透明或不生效），这类毛病过去只能靠肉眼，这一版把它变成每次 `npm run check` 都拦得住的红灯。

### 门禁与发版

- **新增 `scripts/check-token-audit.mjs`（挂进 `npm run check`）**：一次对完三个方向——① 有人消费（CSS 里 `var(--x)` / 主题 JSON 里的键）却**没定义**；② 定义过却**全仓零消费者**（含主题里写了也没人读的死键）；③ 主题引擎会合成并广播、界面却**没人接**的键。受管键名单**从引擎源码现场读**（不手抄第二份），带 `--self-test`（正负控在内存里跑），豁免分五类且逐条写明理由。
- **首跑即抓出并修掉一处真账（作者面）**：新建插件脚手架的样式模板里，标题与按钮写的是 `var(--text)`——宿主从未定义过这个变量，写错名字不报错、只让文字静默变透明；现改为 `--text-primary`。作者轴 `create-linkdesk-plugin` bump 并发 **0.1.22**。
- **两条主题图标色变量定去留**：`--icon-active` 全仓零消费者（主题里写了也不生效）⇒ 记入退休名单，主题仓里对应的死键随后续主题同步清理；`--icon-inactive` 保留（欢迎页在用）。

## v0.2.36（2026-10-03）

**安装器把上一版留下的几处实机毛病收干净。** 上一版为了给开始菜单补一个卸载入口，那个入口却指向了一份退出时会自己消失的副本，连系统「设置 → 应用」里的条目一起失效；同批的进度条配色也一直没生效。这一版把卸载入口改回安装目录里的正主、撤掉开始菜单那条多余的入口，并修好进度条配色。

### fix

- **卸载入口改为安装目录里的 `uninstall.exe`**：双击它直接进入卸载界面。上一版把开始菜单那条「卸载 LinkDesk」指向一份卸载用的副本，而那份副本退出后还会自己删掉，于是卸载入口与系统「设置 → 应用」里的条目一起变成死链；把副本放进开始菜单本身也不合常理。现在只用安装目录里这一份正主，开始菜单里那条多余的入口随之撤掉。
- **安装器点 ✕ 退出不再误删自己**：上一版只要处于卸载流程，无论有没有真的执行卸载，退出时都会把安装目录里的卸载程序删掉。现在只有卸载真正跑完、且确认系统里的程序条目已经移除，才会自清；任何中途退出都不动它。
- **安装 / 卸载进度条恢复定版配色**：上一版进度条只剩灰色轨道，紫→绿的填充没显示出来。根因不在配色本身，而在一处注释的写法提前结束了注释、把紧邻的颜色变量定义一起吞掉；现按定版恢复。
- **覆盖安装不再留下旧名称的残留**：覆盖安装时会清掉安装目录里此前版本遗留的文件，避免新旧两套混在一处。
- **安装包自身的复制更稳**：把安装程序复制进安装目录这一步加了重试与字节校验，复制不完整时会重来，而不是留下一个坏文件。

### 说明

- **安装包内嵌的第三方组件与许可**：解开安装载荷用的是 **7-Zip** 官方解包器 `7zr`（**LGPL**，版本 **25.01**，许可与源码见 https://www.7-zip.org/ ）；界面用的是 **Newsreader** 与 **Geist** 两款字体的拉丁子集（均 **SIL OFL 1.1**，随包附 `OFL.txt`）。软件本体仍是 MIT。

## v0.2.35（2026-10-02）

**安装器修一批实机问题，并回退一页。** 上一版安装器积了一批只有真机上才会暴露的毛病（图标、卸载入口、系统 PATH、临时残留、许可协议链接、字体），另有「更多配置」那一页的设计稿当时还没定稿、等于拿未定稿的东西上了机器——这一版把它整套撤掉，重做要等设计定稿之后另走一遍流程。

### fix

- **快捷方式图标不再是一张白纸**：桌面与开始菜单里的图标位置多写了一个参数，Windows 因此读不到图标。
- **开始菜单里补上「卸载 LinkDesk」**：此前只能去系统「设置 → 应用」里找它。
- **安装不再改写系统 PATH 的类型**：往 PATH 追加安装目录时会把系统原有的「可展开字符串」压成普通字符串，可能让 `%USERPROFILE%` 这类路径在其他程序里失效；现在装了、卸了都保持原样。
- **安装器退出后不再留下自己的临时目录**：此前每装一次（升级也算）就往 `%TEMP%` 留一个 `linkdesk-bootstrapper-*`，只删得掉界面文件、删不掉 WebView2 的数据夹，会随版本一直累积。
- **安装界面脚注的「许可协议」链接真的能点开**：此前点了毫无反应。
- **安装界面字体随包**：界面声明使用的 Geist 此前没有随包，真机上显示的字样取决于这台机器装没装它。
- **出厂件里不再写死开发机的路径**：自定义安装的输入框、安装完成屏的「装在这里」、卸载确认屏的副标题、数据徽章，此前都可能显示 `C:\Users\fengy\...`，现按实际安装位置显示。
- **安装器「更多配置」页整块撤除**：欢迎屏上那个入口按钮、独立那一屏的竖排勾选项与「缓存目录」行、两种语言对应的 7 条文案，以及评审页生成器里配套的四种定格态，一处不剩。**下一个安装包里不再有这一页**；30 个界面状态的评审页随之重新生成（从 34 幕回到 30 幕）。

### 说明

- **安装包内嵌的第三方组件与许可**：解开安装载荷用的是 **7-Zip** 官方解包器 `7zr`（**LGPL**，版本 **25.01**，许可与源码见 https://www.7-zip.org/ ）；界面用的是 **Newsreader** 与 **Geist** 两款字体的拉丁子集（均 **SIL OFL 1.1**，随包附 `OFL.txt`）。软件本体仍是 MIT。

## v0.2.34（2026-10-02）

**欢迎页与安装界面一起重做。** 欢迎页告别「通用调试容器」时代：标语换成「一个容器，装下你所有的工作方式」，版式重排，最近列表会认失效文件、帮助区三行真的能点，关光标签页后不再自动弹回它，而是留下一张安静的空场背景。安装器那 30 个界面状态（安装 18 ＋ 卸载 12）也逐屏过了一遍：语言药丸压住窗角弧线、进度数字挤成一团、卸载确认屏两个勾选框左右不齐、卸载完成屏那圈渐变彩环像在庆祝。切换界面的过渡同样换了——不再是整屏匀速上浮，而是「窗不动、内容按阅读顺序逐层落定」。

### fix

- **安装窗口最外那圈小圆角去掉了**：此前窗口四角由系统画一圈 ≈8px 圆角（半径由系统定，改不到与玻璃外壳的 32px 一致），角上还露出一点灰底，看着像没对齐。现在窗口做成逐像素透明——轮廓就是玻璃外壳自己那条 32px 弧线，窗外直接是桌面，原来的灰角随之消失。若系统上用不了透明机制，窗口会自动退回原样（不透明＋系统圆角），不会出现白角、黑角或点不动的空窗。
- **窗口左上角三层弧线同心**：语言药丸内移（`8px`→`20px`）并改成小圆角矩形，内容顶距相应让出（44→58px），内窗圆角 24→22 与玻璃外壳的 32 同心——三层弧线包边等宽。
- **进度数字不再挤成一团**：根因是 `.pct` 的负字距（按 76px 字号算出的 −3.8px）被子元素继承了过去，字号一字未动，只把继承来的字距掐掉（装 / 卸两侧都修）。
- **卸载确认屏的勾选框与警示块左对齐**：这两块原来各自居中，左沿差 70px；现收进一条内容列，那句「删除后不可恢复」的警示也从末行只剩一个字变成两行。
- **卸载完成屏的圆圈去色**：原来沿用安装侧那套紫绿渐变＋紫光晕，在卸载这一屏读起来像在庆祝；改成与窗口同色的玻璃面，语义全交给对勾。
- **按钮左右对称**：不带圆形箭头的主按钮（版本守卫的「退出安装」、卸载完成的「完成」）此前左侧留着给箭头圆片的位置，文字因此偏右。
- **自定义安装展开时不再贴住按钮行**；**路径错误提示改为常驻位置**（不再一出现就把下面整块顶下去）；**解压完成后「取消安装」置灰**（这一步之后不再受理取消，与宿主行为一致）。
- **卸载完成屏告别语**：「谢谢使用」→「**感谢使用**」。

### feat

- **欢迎页重做**：标语改为「一个容器，装下你所有的工作方式」，分区排版与卡片 hover／焦点态重做，键盘可达与无障碍标签补齐；卡片图标显示各视图自己的图标（此前一律是兜底的文件图标），与插件市场同一套身份图。
- **「最近」列表更结实**：文件被删掉或移走的条目灰显并打上「已删除」，点一下给提示、随后自动从列表移出（已卸载插件的记录同理）；每条悬停出现「×」，可手动移除。
- **帮助区三行真的能点**：快捷键、「使用文档」、AI 操作手册三个入口就位；「使用文档」暂无正文时先指路随包发货、离线可读的 AI 操作手册。
- **关光标签页不再弹回欢迎页**：主区改为一张安静的空场背景（大 logo ＋ LinkDesk 字标，字体跟随「界面字体」设置）；要回欢迎页走「开始」卡、「+」菜单或帮助菜单里的入口。
- **切换界面的过渡重做**：旧版是整屏作为一个刚体、同一条曲线匀速率上浮 18px 并去雾 0.8s；现改为**屏面只落 10px（0.42s，指数级减速）＋ 去雾单独一条且更早收干净（0.26s）＋ 屏面内元素按阅读顺序每层错开 40ms**（标题 → 正文 → 按钮）。全程 ≤0.54s，比原来更快，且有了层次。完成屏的圆环与彩粒（安装侧）保持原样；`prefers-reduced-motion` 下照旧压到瞬时。

### 说明

- **安装包内嵌了两样第三方组件，许可如下**：解开安装载荷用的 **7-Zip** 官方解包器 `7zr`（**LGPL**，版本 **25.01**，许可与源码见 https://www.7-zip.org/ ）；界面用的 **Newsreader** 字体拉丁子集（**SIL OFL 1.1**，随包附 `OFL.txt`）。软件本体仍是 MIT。
- **插件作者注意**：「开始」卡与「+」菜单改为白名单制——视图要出现在这两处，需在插件清单里声明 `standaloneOpenable: true`；未声明的视图从此不出现在这两处（官方插件已全部补上并各自发版，第三方插件需作者发一版补齐）。

## v0.2.33（2026-10-01）

**主题与图标主题的名字彻底归位。** 主题/配色的显示名不再中英拼排，图标主题下拉也不再露出注册键——见下面两条；同时插件的「更新记录」分发面瘦身，只保留最近 5 版。

### feat

- **主题名不再「中英拼在一起」**：此前官方主题插件的名字写成 `薄荷苏打 Mint Soda`——中文界面读出来也是中英混排。现在**名字一律写中文原文**（「薄荷苏打」「海盐薄荷」），中文界面显示中文、英文界面显示译名，与 `app.themeColor` 的配色名同一条规则。译名住**各插件自己的字典**（谁的仓谁译文），故**插件更新后才生效**（本批官方各主题插件已随更新改名）。切换界面语言时，主题卡片与配色下拉**当场翻新**，不必重启或重进设置页。
- **图标主题下拉不再显示注册键**：「主题 · 图标主题」那一项此前列的是原始 id（形如 `主题插件名.某图标集`），现在显示名字——壳自带那张叫「内置图标集」，插件按各自声明的名字显示（如「粉彩图标集」）。装 / 卸图标主题插件时**列表与名字当场刷新**；换界面语言时名字跟着翻新（与主题名同一条规则，译名住插件自己的字典 ⇒ 官方粉彩图标集请更新到 `v1.0.6`）。

### 说明

- **插件「更新记录」只保留最近 5 版**：插件市场目录与插件包自带的更新记录，现在只带最近 5 个版本的说明——更早的记录不再随目录与安装包传输，装插件、查更新时传输量更小；更早版本的历史说明可在各插件的仓库页查看。

## v0.2.32（2026-09-30）

**主题设置里那两张「兜底卡」不再是两个颜色词。** 「主题 · 整体配方」排在最前的两张，此前一张叫 `Dark`（壳自带、不属于任何插件、预览区还是空的）、另一张叫 `Light`（官方主题插件给的）——名字读起来像同一套的深浅两搭子，实际一个来自壳、一个来自插件。现在壳那张叫「**内置**」（浅色那张兜底叫「内置浅色」），官方主题插件的配方叫「**官方主题**」——名字本身就把两者分开了。

### fix

- **壳内置的两张兜底配方改名**：`Dark` → **「内置」**（配色名 → 「深色」），`Light` → **「内置浅色」**（配色名 → 「浅色」）。名字是壳自己的文字，走翻译（英文界面显示 Built-in / Built-in Light）。🔴 **配方 id 一字不动**（`dark`/`light`）⇒ 你 `settings.json` 里的 `app.theme` 零迁移、零感知。
- **官方主题插件的配方改名**：「官方默认」→ **「官方主题」**（与插件本体同名），随插件 `v1.0.10` 一起发布并已收录进官方目录；插件卡里的两个配色仍叫「浅色 Light」/「深色 Dark」。
- **命令面板里的主题选择器**（`主题：选择主题…`）同一条口径：壳那张显示「内置」、插件那只显示「官方主题」。
- **左下角那颗齿轮改由软件本体自带**：此前它是「设置插件的一个图标」——插件缺失或停用时齿轮会跟着消失，而且**任何插件把图标放到底部都会变成第二颗齿轮、连自己的页面都打不开**。现在齿轮由软件自己持有（永远在、与插件装卸无关），底部图标恢复它本来的意思：**点谁开谁**。
- **配套的插件更新**：设置插件随之让位（**需要本版或更高**；已发 `v1.0.24` 并收录进官方目录）。⚠️ **齿轮的第一眼长相与本版之前完全一样**——但若你的设置插件还是旧版（软件更新不会替你更新插件），底部会短暂出现**两颗齿轮**：上面那颗开设置、下面那颗开菜单。到「插件市场」把设置插件更新到 1.0.24 即可回到一颗。
- **齿轮里的「设置」不再留空条目**：没装任何设置插件时不显示这一条（此前会出现「点了没反应」的空条目）。

### 说明

- 只改**显示名**，不动任何 id、不动任何用户设置。两张兜底配方在「卸载掉主题插件」时照旧接管（界面回落到壳自带配色）。

## v0.2.28（2026-09-29）

**AI 现在一眼就能看出「哪些设置被人改过」**——上一版它能读单个设置、能改、能删，但「有没有被改过」这件事读不出来：配置列表只给声明面（键名／类型／默认值／枚举／说明），要问「哪个键被改过」只能一个键一个键去读。这一版把这一问变成一次调用，并把覆盖信息补进那张表本身。

### feat

- **配置覆盖清单**（`workbench.action.listOverrides`）：一次调用列出**所有被改过的配置项**及其值（用户层／工作区层／生效值各一份）；**没被改过的键不出现在结果里**，空表就是「谁都没改过」。同样的这一问，此前要按已声明键逐个读——今天就有一百多个键，也就是一百多次调用。
- **配置列表每条自带「有没有被改过」**（`workbench.action.listConfigurations`）：每条键**就地**多两个字段——`userValue`（用户层设的值，没改过为 `null`）与 `overridden`（是否被覆盖）。加这两个字段是为了**防误判**：列表里若没有覆盖信息，调用方只能自己推断，推错就会拿一个**真有覆盖**的键去试删——那删掉的是用户自己设的值（哪怕它恰好与默认值相同，性质也变了：不再是「跟随你自己的设置」）。现在覆盖信息就在调用方已经在看的那张表上。

### docs

- **手册补上「先列后清，别自己推断有没有覆盖」**：03 章新增这条告警与正确读法（用 `listOverrides`，或直接看列表里就地带的 `overridden`），并把新命令写进命令索引与「按路径读什么」总览。
- **作者文档英文版补齐一条 API**：侧栏视图排序（`sidebarAction` 的 `reorder`）此前只写在中文原文里、英文版漏了一条，现已补齐并重建离线文档包。

## v0.2.27（2026-09-29）

**门外现在删得掉用户覆盖了，也看得见「这一笔顺带改了别的」**——上一版 AI 能写设置，但写信写不出「删」（`value:null` 被判非法、`resetSetting` 要先弹确认框）；这一版把它补成一个正经命令，并让写回执如实交代级联副作用。同批修的还有串口端口面那两个「猜靶子／认错人」。

### feat

- **清配置覆盖**（`workbench.action.clearConfiguration`）：给一个键，**删掉这条用户覆盖**——回到「没改过」（落回默认值／主题），回执带 `{key, cleared, persisted, previousUserValue, userValue, effectiveValue, alsoChanged}`。三道拒写门与 `setConfiguration` **一字不差地对齐**（键未声明／`ai.*` 禁写／显示槽／类型等），其中 `ai.*` 的拒绝**故意同样拦「删覆盖」**：删掉一条 `ai.*` 覆盖会落回默认值，未必等于「关」——被管的那扇门不许由 AI 自己解锁。
  - 语义分得开：`userValue` 删完回 `null`（**无覆盖**），不是「有覆盖且恰好等于默认」——两者在设置页上长得不一样，回执也照实说；本来就没覆盖 ⇒ `{cleared:false, noop:true, reason:"no-override"}`（**没做任何事**）；没删掉／没落盘各有 `reason`。
  - 键在设置页另有一枚「重置为默认项」（`resetsToDefault`，效果 = 不跟随主题）时，回执带一条 `notice` **说清两者终点不同**——本命令删的是用户覆盖，不是那枚按钮。`resetSetting` 那条老命令仍弹确认框、仍不回执（无人值守别用）。
  - `value: null` 与「只给 key 不给 value」两条老报错现在都**指向这条新命令**（前者判 `bad-type`、后者判 `bad-args`）——上一轮外部 AI 正是卡在这里找不到门。
- **写回执交代级联副作用**（`alsoChanged`，`setConfiguration` 与 `clearConfiguration` 都带）：写入前后**当场比对用户层**，列出被同道顺带改掉的别的键（`[{key, userValue}]`），不是猜的。动机是一个实测坑：写 `app.appearanceMode` 会连带清掉自定义玻璃／背景覆盖——校验面管类型／枚举／上下界／声明面／`ai.*`，**管不了「合法却有副作用」的写**，那就如实报出来（级联是异步的，回执前留了一个落定拍，避免报出一份「还没冒出来」的账）。
- **串口端口面不再猜靶子**（serial-monitor 1.0.28，随市场更新）：多会话下 `openPort` **只给 `portName` 会改绑「当前活跃会话」的口**，而活跃会话随用户切前台标签页变 ⇒ 同一条命令两种结果（真机复现：用户为了配合调用切到 COM3 的标签页，同一个调用就落到别的会话上了）。现在这种调用**直接拒**，报错带「现有哪几条、各自绑谁、谁是活跃」并指向 `listSessions`；不带 `portName` 的调用、单会话场景一概不受影响。回执另补 `previousPortName`（改绑前那个口）。
- **端口回执认对人**（同批）：`closePort` 回执里的 `sessionId` 以前报「解析出来的那条会话」（缺省 = 活跃会话）——真机上关会话 48 的 COM3，回执却写 49。现在报**这个口的属主**，点名了非属主就另带 `requestedSessionId` 两条都给。
- **命令面板标题不再兼职当读数**（同批）：七条串口开关的标题此前按当前状态在两条文案间翻，可是「一个命令 id 只有一个标题槽」而状态是每条会话各自的——多开一个串口标签页就多一个写手，谁都可能把槽写成自己那条的状态（真机复现：明明是「开」，标题读成「关闭…」）。现在一律固定动作名（「切换消息回显」这种），视图侧那六处按态重注册整块删掉，读状态走回执 `value` 或 `listSessions`。

### fix

- **手册把「删覆盖」这条路写全了**：03 章 §6 补 `clearConfiguration` 的用法与回执、`alsoChanged` 的读法、以及「`value:null` ≠ 删覆盖」这条易错点；并如实写明门②（池侧 JS）**没有**删覆盖的门——`configuration.set(key, 默认值)` 写的是「一条恰好等于默认的覆盖」，与「没改过」不是一回事。串口那节补上端口面两条新规矩与「标题不是读数」。
- **订正上一版 CHANGELOG 里写错的三处命令前缀**（v0.2.25 那节把四条读数命令写成 `app.getConfiguration` 一族，真名是 `workbench.action.getConfiguration` / `listConfigurations` / `getLayout` / `listViews`）：软件本体从发布起就一直是对的，错只在那一节的文字——但照着一节抄就会撞 `EUNKNOWN`（本版真机复验时我就撞了）。现已就地改对（同一个 id 的旧写法在 `交接.md` / `05-启动词.md` 也已一并订正），不改已发布的 v0.2.25 标签与产物。

## v0.2.26（2026-09-29）

**AI 现在能改设置，也能找准「哪一路串口」**——软件外接进来的 AI 此前只能读设置、改不了；串口一多，它分不清该动哪条会话。

### feat

- **配置写入命令**（`workbench.action.setConfiguration`）：给一个键与值，写进**用户层**并当场**读回来**——回执带写入前后两份值（`previousUserValue` / `userValue` / `effectiveValue`），所以「改成了没」不必再翻设置文件。写之前先过声明面：键没声明、值类型/枚举/上下界不合、目标项是**显示槽**（状态行、按钮那类）都会被拒并说明原因。`ai.*` 一族（接入开关、调试端口、账本开关）**一律拒写**——被管的那扇门不许由 AI 自己改，只由用户在设置页点。
- **串口会话寻址**（serial-monitor 1.0.27，随市场更新）：多串口下会话是**多条并立**的（每条一个口、一套设置、一个标签页），而此前命令面只有「活跃会话」一个隐含目标——AI 名义上能改设置，实际上未必改在它以为的那条上。现在：
  - `serial-monitor.listSessions` 列出**有哪几条会话**、谁是活跃、每条的口与收发设置现况；
  - 六条会话态开关（回显 / 行号 / 系统消息独立显示 / 自动重发 / 自动清屏 / 收发模式）都能**点名** `{sessionId}`——**点名了却找不到那条会话就如实拒**，不会静默落到活跃会话上；
  - 开关的回执带 `field` / `previous` / `value`（**改完读回来的**）⇒ 状态直接读回执，不必从命令标题反推。
- **串口硬件读数**（`serial-monitor.listPorts`）：这台机器上**插着哪几个口**、各自开着没、绑在哪条会话上——与界面「端口」下拉同一条腿。此前软件外只能靠猜口名，或直接去开（拿第一个可用口）。

### fix

- **手册里两处已经过时的说法**（手册随安装包发货，用户与 AI 都会读到）：市场源「添加」被写成「命令面缺、只能界面点」——其实 `marketplace.addSource` 早已随包发货；以及串口那节的收尾仍说「发送与编码切换多为界面操作」——其实两条命令都在。现已按实际能力改写，并补上**哪条门够得着哪个面**的说明：软件外（CLI / MCP）**只有命令面**，`window.linkdesk.*` 那套是插件运行时的面，门外够不着——要找能力先看命令清单里有没有，而不是猜。
- **同名不同物不再埋雷**：`workbench.action.getLayout` 读的是窗口/侧栏/面板的**几何**，与插件侧 `pool.getLayout()`（分屏树）**不是一回事**——手册现在把这一条写在明处，并指明软件外要看分屏结构走 `tabs`。

## v0.2.25（2026-09-29）

**AI 现在读得到「软件此刻什么样」**——主题、分屏比例、侧栏宽度、已开视图都能一条命令问到；命令行的提示文案也不再夹着它读不懂的内部编号。

### feat

- **四条读数命令**（外部 AI 的「问现状」面）：`workbench.action.getConfiguration`（读一个配置项，带生效值与来源）· `workbench.action.listConfigurations`（列全部）· `workbench.action.getLayout`（布局：容器尺寸、侧栏宽、面板高、分屏比例）· `workbench.action.listViews`（已开视图与所属容器）。此前 AI 要答「当前主题是什么」「某个分屏分支比例多少」「侧栏多宽」，只能去翻设置文件或猜——现在一条命令拿到权威读数（取自界面正在用的那份状态，不是另算一份）。
- **分屏比例能精确设**（`workbench.action.setSplitSizes`）：给定分屏分支与两侧占比，比例真的落到布局上；设不动时如实回「没变」并给出原因（不是分屏 / 找不到该组 / 比例不合法），不再默默成功。
- **串口插件的回声读得回来**（serial-monitor 1.0.26，随市场更新）：新增两条拉取式命令 `serial-monitor.readSince`（按游标读新数据，回 `{items, cursor, lost}`）与 `serial-monitor.receiveStatus`（水位：缓冲里有多少、哪个口开着）——外部 AI 能完成「开端口 → 发指令 → 读回声 → 据回声算下一组参数 → 再发」的完整调试闭环，不必绕过软件去开串口。

### fix

- **命令行 / MCP 的提示文案不再夹内部编号**：`linkdeskctl --help`、`describe` 的输出与 MCP 工具说明里此前夹着开发时期的内部工作序号——对使用者（人和 AI）既查不到、也无从判断要不要查；现已清掉，提示只说要做的事（作者文档里同类编号一并清理）。

## v0.2.24（2026-09-29）

**命令行入口在哪种终端里都敲得动**——cmd / PowerShell 与 Git Bash 这类终端，现在共用同一个名字 `linkdeskctl`。

### fix

- **修掉「在 Git Bash（MSYS2 / Cygwin 同）里敲 `linkdeskctl` 说找不到命令」**：安装根此前只带 `linkdeskctl.cmd` 一份垫片——`cmd.exe` 与 PowerShell 靠 `PATHEXT` 能解析到它，而这类终端**不看** `PATHEXT`，只认不带扩展名的命令。现在随包多一份**同体**垫片（无扩展名 ＋ `#!/bin/sh`），两种终端都是同一句 `linkdeskctl …`，不必记扩展名。
  - 只影响 **0.2.22 / 0.2.23**：命令行能力从 0.2.22 起随包。
- **同类问题不会再悄悄发生**：两份垫片现在有机械门禁盯着——只许 ASCII 注释 ＋ LF 行尾、两份的启动配方必须逐字一致、打包声明必须在（随 `npm run check` 每次拦）。0.2.23 修的那类「垫片被读坏」不会再溜进安装包。
- **`linkdeskctl status` 不再把「为什么连不上」说错**：它是 AI 接手后通常敲的**第一条**命令。此前探活失败时它会把真实原因丢掉、一律报成「这次探活没连上（CONNECT_FAILED）——稍等重试」——于是「凭据不对」被误诊成网络问题，AI 就照「重试」一直等下去；现在如实报真实原因（凭据不对 / 应答不成协议）。同时**认人这一步补上了**：记录里的进程与真答话的进程不是同一个时，会明说「有人应答，但不是记录里那个进程」，不再报「在服务」（同一条记录下别的子命令早就报 `STALE_IDENTITY`，只有它漏了）。命令行的两个子命令 `status`/`ping` 现在对同一情形给同一结论。
  - 只影响 **0.2.22 / 0.2.23**：命令行能力从 0.2.22 起随包。
  - 这两处的判据（含 5 条正控 ＋ 7 条负控）已进 `npm run check`——命令行此前一行测试都没有。

## v0.2.23（2026-09-29）

**修掉「装完之后命令行入口不工作」**——外部 AI 接入的两条通道（命令行 / MCP）现在装上就能用。

### fix

- **安装版里的 `linkdeskctl` 以前完全不干活**：在中文 Windows 上，命令垫片文件里的中文注释会被 `cmd` 按系统码页解析坏，把紧随其后的「以命令行模式运行」那行设置一起吃掉——敲 `linkdeskctl status` 不会打印状态，而是**直接弹出一个 LinkDesk 窗口**；MCP 客户端（`linkdeskctl mcp`）同样起不来。现在垫片只保留纯 ASCII 注释，命令行与 MCP 两条通道在安装版里都能正常出结果。
  - 只影响 **0.2.22**：命令行与 MCP 能力是那一版首次随包出场。
  - 已经装了 0.2.22 的：更新到本版即可；临时也可绕开垫片——`LinkDesk.exe` 带 `ELECTRON_RUN_AS_NODE=1` 直接跑 `resources\linkdeskctl\linkdeskctl.mjs`。

## v0.2.22（2026-09-29）

**04-软件更新 攒批第八批（AI 友好化-全自动操作：让外部 AI 读得到、开得了、操作得动）**——0.x 向后兼容，patch 位。

### feat

- **设置里多了一整块「AI 接入」**（左导航第 18 项）：三个开关（命令行通道 / MCP 通道 / 操作记录，**默认全关**——关着的时候外部 AI 一行也读不到）· 三条接入引导（Claude Code / Codex / 自定义客户端，各给一段可直接粘的配置）· 完整能力清单（当前这台软件上 AI 能读到什么、能做哪些动作，逐条列给你）· 凭据（连接令牌，可查看/重置）· 开放范围与安全明细（敏感动作单列）· 操作记录（最近谁让软件做了什么）。设置页里每一个配置项都真的落到运行时，不是摆设。
- **两条外部通道通了，不用鼠标也能把软件用起来**：① **命令行** `linkdeskctl`——装一个插件、打开它的标签页、执行任意命令、发一条带按钮的通知、读当前布局/标签页/通知列表；`--json` 给脚本用、`--help` 自己讲清每一步。② **MCP**——任意 MCP 客户端（Claude Code、Codex 等）挂上就能用，工具清单是**从正在运行的软件实时派生**的，不是手抄的静态表。两条通道共用一份「白名单 + 令牌 + 默认关」的门。
- **软件自带的「AI 操作手册」**（帮助菜单 → AI 操作手册）：8 章，讲清「AI 能读到什么 / 怎么操作 / 哪些够不着（要鼠标的只剩哪些）」，命令索引**由命令注册表生成**（不会写着写着跑偏）；随安装包一起装、**断网也能开**，页头版本号与软件版本一致。
- **敏感动作统一「问一声」**：**安装插件**与**应用更新（要重启安装的那一跳）**这两个动作，不管从哪条通道发起都会弹确认——**你不点头就不执行**；被拒绝时 AI 收到明确的「被用户拒绝」，而不是一个假的成功。
- **操作面补齐——「点得到的，都能用命令/API 做到」**：悬浮面板的**移动与调大小**补上 API 与三条命令（含读回几何）；侧栏宽度、底部面板高度、分屏比例各自有了非鼠标出口；三只官方插件（串口监视器 / 文件树 / 设置）补了一批命令与逐条说明，命令面板里搜得到、看得懂。
- **给插件作者的三件**：命令化规范（`docs/03-插件制造/21-插件命令化规范.md`）· 新建插件脚手架**默认带命令注册样板** · 只报不拦的自查尺 `npm run audit:plugin-commands`（列出「有界面却没有命令」的插件）。

### fix

- **修掉「被拒绝却记账成功」**：AI 发起的敏感动作被 Esc 取消时，以前账本记 `ok: true`（像做成了），现在记 `EUSERDENIED`，AI 不会被误导。
- **命令执行改走严格出口**：调一条不存在的命令会**响亮报错**（以前静默 no-op），AI 不必猜「到底跑没跑」。

### 门禁与发版

- **作者轴四包**：`@linkdesk/contracts` **0.1.24**（读取面/操作面新契约）· `@linkdesk/plugin-sdk` **0.1.53**（`publish` 上传前**断言「包内 plugin.json 版本 == Release 版本、分发件比源码新」**——机器挡住「tag 是对的、包是旧的」这类事故，可 `--force-build` 逃生）· `@linkdesk/plugin-docs` **0.1.39**（API 契约文档 ＋ 命令化规范「常驻纪律」一章同笔）· `@linkdesk/ui` **0.2.22**（与壳同号锁步）。
- **插件侧同批收录**：出厂三只追新（editor **1.0.15** · file-tree **1.0.18** · settings **1.0.22**）＋ 串口监视器 **1.0.25**；跨仓一次走到端（publish → 官方目录收录 → 随包同步）。
- **新建 `docs/07-AI操作手册/`（8 章）并挂进生成链**：命令索引一章由脚本从注册表生成，漂移即判红；软件内入口与随包产物同源。

## v0.2.21（2026-09-28）

**04-软件更新 攒批第七批（侧栏折叠 ＋ 吸顶回归 ＋ 提示条收尾）**——0.x 向后兼容，patch 位。

### fix

- **侧栏 section 的「快速折叠」修好了**（侧栏标题上右键 →「视图」）：以前点其中任何一项都**毫无反应**（**安装版同样无效**）。现在点一下就把它收成只剩标题条、再点展开；勾选态跟着实际开合走，与 section 头左侧箭头**同一个真相**（任一处操作另一处都跟着变），重启软件后仍保持你最后一次的开合状态。
  > 三层根因：菜单项没带上「点的是哪一个 section」⇒ 命令无处派发；折叠状态只记「收起的」不记「手动展开的」⇒ 对插件默认收起的 section 会算反方向；渲染层同时用了两份折叠状态 ⇒ 即使状态变了也画不出来。
- **侧栏工具栏与 section 标题恢复吸顶**：以前工具栏那行和 section 头会跟着内容一起滚走（**左右侧栏同病**）；现在滚动时它们钉在原位——你滚到哪都能看到、能点到。
- **输入框＋下拉那类控件（串口波特率那一格）点击面归一**：以前箭头**只能收起、不能展开**，箭头与内边距都是死区，必须正好点在输入框上；现在整块触发器都能开合，与其它下拉一致。
- **标签页提示条不再显示内部编号**（如 `settings-2`）：改显用户可读的标题。

### feat

- **悬浮面板里的提示条并入统一提示系统**：面板上 □ ✕ 的提示以前是**另一套机制**（没有气泡、字号偏小），现在与全软件同一套——带气泡尖角、带快捷键键帽。
- **提示条落点与尺寸返工**：说明类提示改用中号气泡（13px／内边距 5×12／最大宽 300）；主轴可贴窗口边、副轴居中、**绝不压住你指着的那个按钮**（以前 ✕ 的提示会盖住 ✕ 本身），长文案不再压住标签栏。

## v0.2.20（2026-09-27）

**04-软件更新 攒批第六批（悬停提示系统全链 ＋ 程序图标返工）**——0.x 向后兼容，patch 位。

### feat

- **悬停提示统一成软件自己的「轻提示条」（HintTip）**：以前鼠标停一会儿弹出的小方框是 Chromium 的原生提示——不受主题与字号管辖、跟界面不搭、也不显示快捷键。现在换成壳自己的轻提示条：**颜色跟着主题走、字号跟着缩放走、贴到窗口边缘自动翻面、鼠标移开立刻收、密集划过只出一张不闪屏**。不是「换一半」——**壳内 43 处（21 个文件）＋ 4 只官方插件 74 处**同一批全部换过。
- **提示条自动带快捷键**：凡是绑了命令的按钮（标签栏关闭、面板开关、侧栏切换等），提示条会在名称后面显示它**当前的**快捷键（两段式组合键 `Ctrl+K Ctrl+H` 也正确显示）。跟右键菜单用的是**同一份数据、同一种键帽画法**——全软件从此只剩一种快捷键长相。
- **说明类与揭示类分开**：说明类（这个按钮是干什么的）鼠标停稳 **120ms** 才出，划过不误弹；揭示类（被截断的完整路径 / 标签页标题 / 颜色码）**立刻出**——要的就是赶紧把截断的字看全。
- **总开关**：设置 → 通用 → 界面 → **「悬停提示——鼠标停在图标/按钮上时显示名称与快捷键」**，关掉即全软件不再弹提示（默认开）。
- **图标按钮补上无障碍名**：有 7 枚按钮里面只有一枚字形，原本唯一的「名字」就是被换掉的那个原生提示。换提示的同时给它们补了 `aria-label`，读屏软件念得出；而**有可见文字的按钮一律不补**（不让无形名字盖掉有形文字）。

### fix

- **程序图标意象做反（C 案返工）**：上一版把图标做成了「描边六边形＋蓝点」，而正典意象是**实心六边形＋三个白孔**（描边那套是欢迎页水印的语言，不是图标的）。本轮按 C 案返工：`build/icon.svg`（唯一真源）重出全套资产，`icon.ico` 八帧与软件内标题栏/关于页/启动过场同源跟新。

### 门禁与发版

- **新增「原生提示必须收编」三条腿**：壳侧 `check-native-title`（＋ 白名单账——新写一处原生提示即判红，收编了必须销账，账不会烂）· SDK ESLint 腿 `linkdesk/no-native-title`（第三方插件作者新写即红，要豁免必须写明理由）· 作者面文档 §13 同步。两条腿互相 import 不了 ⇒ 钉三句口径锚词 ＋ 双向断言，判据一漂移 `npm run check` 就红。
- **4 只官方插件同批跟进并各自发版收录**：插件市场 **1.0.45** · 串口监视器 **1.0.24** · 文件树 **1.0.17** · 设置 **1.0.19**；四仓 `minAppVersion` 一并抬到 **0.2.20**——提示条是新件，老壳上 `data-hint` 是死属性，不抬会变成「这些按钮干脆没有提示」。
- **作者轴四包**：`@linkdesk/contracts` **0.1.21**（新增命令表类型 `PoolCommandHints`——提示条的文案与快捷键由壳算好推给池，池仍是哑渲染）· `@linkdesk/plugin-sdk` **0.1.49**（新腿）· `@linkdesk/plugin-docs` **0.1.33**（作者面 §13）· `@linkdesk/ui` **0.2.20**（与壳同号锁步，含 `HintTip` 导出）。

## v0.2.19（2026-09-27）

**04-软件更新 攒批第五批（八件）**——0.x 向后兼容，patch 位。

### fix

- **双段快捷键注册被打乱**：`normalizeKey` 对整串按 `+` 切分排序，chord 第二段被并进第一段 ⇒ a–j 段字母的 chord 键位静默失效（`ctrl+k ctrl+h` 死键）；改为先按空格分段、每段各自归一化。
- **更新检查遇匿名限流**：403 归因读 `x-ratelimit-*` 头（额度未用尽不再谎报限流）；限流文案给确定恢复时刻（删「无需处理」）；落地 #57.9g 检查腿有限自动重试（network/rate-limited，3 棒退避 1/5/20 分钟，全程静默）。
- **标签栏关闭焦点跳第一格**：关非焦点标签不再抢焦点（原地不动）；关焦点标签去右邻（救活 pickNextActive 死代码）。
- **面板/侧栏显隐重启复现**：真凶 = panelVisible 挂载快照 racing（布局缓存未装载即快照，恒缺省可见）——ready 化修法；侧栏折叠态补持久化（宽度即真相源）；防抖保存「面板无变化早退」吞侧栏保存修正。
- **冒号文件名 ADS**：`layout:ws-1` 文件名 Windows 非法致布局文件静默写进 NTFS 备用数据流——文件名净化（`layout-ws-1.json`）＋旧数据一次性迁移，恢复「文件优先可直编」。

### feat

- **标签栏内容自适应与横向滚动**：标签按内容撑开（64/240 上下限随界面缩放），切/开/关标签自动滚入视野，拖拽边缘自动滚动；斜体 ink 恒定补偿（pin/unpin 零位移）。
- **标签栏开关动画整删**：预览替换＝原位直接替换、开关瞬时（用户拍板「更自然」）；焦点转移语义随新规则。
- **启动过场与加载态（④A/④B/④C）**：主题快照先行（第一帧即用户主题色，OS 层窗背景按持久化主题 seed）；首推延后＋池首帧品牌过场（消灭半截框架与逐个蹦）；内容加载呼吸骨架（100ms 阈值不闪，reduced-motion 降级）。
- **程序图标偏小＋品牌标统一**：正典标单一真源 `build/icon.svg`（六边形+三节点）；icon.ico 八帧重制（内容占比 63%×73% → 89%×93%≈1.5×，补 96/128 高 DPI 帧）；软件内标题栏/关于页/启动过场换同源标（不再出现「LD」文字标与程序图标两套品牌）。


> 每版一条，对标 VS Code changelog。**历史真相源 = [E6 执行清单](docs/02-Electron架构/插件生态与发布/E6-执行清单.md)**（E6 阶段每轮收束细节 + 实机证据全在清单 Batch 注里，此文件只记类别清单）。版本号唯一真值 = `package.json`（不手写第二份，见 [02-产品身份与版本.md](docs/02-Electron架构/插件生态与发布/06-主软件更新/02-产品身份与版本.md) §2.3）。
> 0.x 阶段（开发期）：一切向后兼容变更走 patch 位；破坏性变更走 minor 位。

## v0.2.18（2026-09-27）

✨ **新功能：「关于 LinkDesk」整页重设计**

- 关于页从「八行字段缩在左上角」升级为**一张居中的软件名片**：软件标志、版本号、一句话定位（「一个容器，装下你所有的工作方式」）、本版本与运行环境信息、作者信息与许可出处，分区清楚、窗口再宽也不贴边。
- 新增**作者区**：冯毅力（Encaron）· 邮箱一主一备（点一下直达写信）· GitHub 主页直达；页脚可看 MIT 许可全文、跳转源码仓库。
- **页面文字现在可以划选复制了**（原来整页拖不选）——想摘一段版本号或邮箱，划选即可；「复制」按钮保留，一次带走全部信息。
- 软件的署名口径统一为「冯毅力（Encaron）」（关于页 / 许可证 / 产品信息三处一致）。

🐛 **修复：「导入工作区」点了没反应（两层病一起修）**

- 第一层：选完文件后布局数据被静默丢弃——恢复布局的代码早前架构调整时断线，现已接回；导入结果重启后也会保住。
- 第二层：**文件选择框根本弹不出来**（界面分两层窗口后，弹出框需要的「点击凭证」跨不了窗口）——已改为系统级原生对话框，必定弹出、必定在最前。
- 顺带补齐反馈：导入成功/失败都有明确提示，坏文件（改坏的 JSON / 不认识的版本）会报错而不是沉默。

## v0.2.17（2026-09-26）

✨ **新功能：发行说明标签页「刷新」按钮**

- 发行说明数据此前是 24 小时本地缓存，刚发布的新版本当天在软件里可能一直看不到。现在标签页头部有了「刷新」按钮——点一下就绕过缓存、当场拉取最新版本列表，拉回来的结果会覆盖本地缓存（下次打开也是新的）。
- 刷新过程正文不闪不白：按钮转圈显示「刷新中…」且不可连点；没有新版显示「已是最新」；发现新版本会在旁边指路左侧历史栏；断网时如实显示「正在显示本地缓存」并通知提醒——页面绝不白屏。

✨ **新功能：设置页「通用」分组归类**

- 「通用」里的 8 个设置项按内容分成三节：**界面**（语言 / 菜单栏样式 / 缩放）、**系统集成**（文件右键菜单 / 文件夹右键菜单 / 文件关联）、**更新**（检查方式 / 发行说明开关）。
- 左侧不再有独立的「更新」目录——更新两项并入「通用」（它们本来就是同一批内置设置）。所有设置项的名字、已保存的值与实际行为完全不变。

## v0.2.16（2026-09-26）

🐛 **修复：插件清单里有一处写坏的声明，会让这只插件「装上却什么都没装上」**

- 原因：插件清单（`contributes`）在装载路径上**不做形状校验**。清单里若混进一个空槽或形状不对的条目（例如命令列表里多了一个 `null`、`menus` 写成了数组），此前会让这只插件**从这一项往后的全部贡献静默失效**——菜单、快捷键、主题、侧栏容器与视图统统不再注册，界面上只表现为「插件装上了、面板却空着」，而且没有任何报错可查（异常被装载层的兜底 catch 吞掉）。
- 修复：清单里的每一组声明改为**坏项跳过、其余照常**——被跳过的那一条会在日志里点名（插件 id ＋ 键名 ＋ 第几项），同一只插件里别的好声明不再受牵连。判定口径收得很窄：只处理「空槽」与「形状不对」两类；声明里**缺必填字段**（例如一条命令没写 `id`）仍按各功能自己的规则处理，不归本次。
- 出厂随包的 6 只插件同步到各自最新已发布版：其中 **插件市场 1.0.44** 是本次唯一有变化的一只（内含同源修复的另一半——插件详情页遇到坏声明不再打不开）；编辑器 / 文件树 / 设置 / 语言 / 基础主题维持当前已发布版，无变化。

## v0.2.15（2026-09-19）

🐛 **修复：打开"编辑器"这类大插件的详情页时，整个软件卡死十几秒**

- 原因：市场详情页的兼容状态读数需要扫描插件包内全部代码，这个扫描此前在主进程**同步**执行、且**每次打开详情页都重新扫**——编辑器插件包体最大（37.6MB），扫一次主进程就冻结十几秒，期间整个窗口"未响应"（变灰、鼠标转圈）；详情页标签有持久化，所以重启软件也会立刻复现。
- 修复：① 扫描挪到后台工作线程，主线程零阻塞（多大的包界面都流畅，兼容状态稍后自动补上）；② 读数按"插件＋版本"记账（内存＋落盘），同版本只扫一次，更新到新版本后自动重扫一次；③ 扫描超过 1 秒记录性能读数，方便盯住"哪个包扫得慢"。
- 附带：此前打开编辑器详情页后反复出现的"加载中 → 卡死 → 循环"随之消失。
- 作者轴同批真发：`@linkdesk/plugin-sdk` **0.1.43**（2026-09-20，独立发版——插件作者工具链，软件本体不动）：css-hardcode 报错文案对齐 token 库（补 `--shadow-*` 等七族＋防再脱节对账单测）＋ publish 收尾「远端 marketplace.json 已更新，建议先 git pull」提示 ＋ dev 宿主 `#ld-root` 定高、`:root` 兜底 token 扩到宿主全集（预览不再面板全透明/画布塌陷）＋ `marketplace.schema.json` 随包。来源 = 生态首个第三方 AI 作者 12 坑实测（E6#132-#135）。
- 作者轴同批真发（第二批）：`@linkdesk/plugin-docs` **0.1.29**：作者面动线与发布文档——17 号加「声明组合 → 图标栏点击行为」矩阵＋三图模型（icon/marketIcon/cover）指针块、00 号加图标身份→06 号与 README 媒体→12 号两根阅读指针、13 号发布步新增「在 CI / 非交互终端发布」小节（token 取值链 env＞配置档＞掩码＋`--yes`＋经典 PAT 到期 401 提醒）；`create-linkdesk-plugin` **0.1.13**：脚手架四件套——plugin.json 图标注释升级三图模型＋预置 marketIcon 注释行、resources 预置 `icon-bar.svg`（单色剪影）/`cover.svg`（README 封面）带注释占位、contributes 每键一行速查（statusBar 顶层坑写明）、README「测试工具需自装」过时句修正＋dev 宿主 `#ld-root` 定高约定句。来源 = 同批第三方作者实测（E6#138-#140）。
- 作者轴同批真发（第三批）：`@linkdesk/plugin-sdk` **0.1.46**（2026-09-20，独立发版——插件作者工具链，软件本体不动；0.1.44→0.1.45→0.1.46 同日三连发，0.1.44/0.1.45 均短命版、无消费者）：新增两条门禁腿——「自有类名引用悬空」（className 引用的本插件前缀类名必须在本仓 CSS 有定义，CSS 注释被提前闭合吞规则的根因案机械可抓，动态拼接跳过）＋「window/document 全局键盘监听判红」（报错教 focus 分区正解＝容器 onKeyDown＋tabIndex，正当形态走豁免注释）。＋顺笔补全两件（修复都由新腿豁免注释首次真实踩中）：① SDK preset 把各 check 脚本伪 id（含壳仓惯例的 no-module-level-ipc-listener）登记为 no-op 哑规则——作者照报错文案写的 eslint-disable 豁免注释不再触发「Definition for rule was not found」CLI 假红；② 修复豁免解析器（disable.ts）对**跨行块注释的换行双重计数**——其后所有 disable 指令行号整体偏大、豁免错位失效的既有 bug（加回归钉子单测）。来源 = 同批第三方作者实测（E6#136-#137）。
- 作者轴同批真发（第四批）：`@linkdesk/plugin-docs` **0.1.30**（2026-09-20）：中文维护者面 05 号（UI 写法规约）随包重生成——§4.2 键盘节加「全局键盘监听反模式有腿了」句、§12 加「自有类名引用侧也有腿了」句（含注释提前闭合吞规则的根因案说明与动态拼接跳过口径）。来源 = 第三批 SDK 两腿的维护者面判据落笔（E6#136-#137）。

- 作者轴同批真发（第五批，L11 插件测试覆盖层·会话一）：`@linkdesk/plugin-sdk` **0.1.47**（测试地基收进 SDK——真源新增 `packages/plugin-sdk/src/vitest-setup.ts` ＋ subpath `./vitest-setup` ＋ 5 例对账单测；壳根 `vitest.setup.ts` 收成一行相对引源码）· `create-linkdesk-plugin` **0.1.14**（模板 `vitest.setup.ts` 收成一行指针 ＋ `AGENTS.md` 测试纪律段 ＋ README 指针说明；`check-scaffold.mjs` 断言 12 守「指针形态」）· `@linkdesk/plugin-docs` **0.1.31**（作者面 13 号中英两篇新增「插件仓里的测试怎么写」六条＋文档地图一行；中文维护者面 01 号改写两处「逐字副本」旧话）。官方 5 仓（指针＋lock＋AGENTS.md）与 13 只声明式仓（AGENTS.md）各仓一笔落盘。来源 = E6#144-#146。

## v0.2.14（2026-09-19）

🔌 **装插件时，它声明的依赖会自动一起装上**（此前缺依赖只会「挂起等待」）

- 装 A 时，A 清单 `requires` 里缺失的依赖由壳在**同一个安装任务内**自动先装：内联递归、不占第二个并发槽（依赖链死锁从构造上不可能）；依赖进度显示在原安装行上（「正在安装依赖：X」）；失败会指名哪个依赖、什么原因，且父插件本次解压产物自动回滚——重试干净可用。
- 解析半径 = 安装来源市场（市场插件随安装请求带条目来源 URL，壳不内置任何目录地址）；已装依赖不重复下载，禁用的依赖**不自动启用**（维持「缺依赖挂起」的诚实可见）。
- 请求不带来源目录时行为与上一版**完全一致**（向后兼容，零破坏）。
- 作者轴同批真发：`@linkdesk/contracts` **0.1.20**（安装请求契约新增可选 `catalogUrl`）· `@linkdesk/ui` **0.2.14**（与壳同号锁步）· `@linkdesk/plugin-docs` **0.1.28**（分发格式 §requires 补自动装语义）。

## v0.2.13（2026-09-19）

🧭 **插件与壳从此共用同一套界面零件——壳换一次皮，所有插件跟着变**（界面一个字没动；用户能感觉到的只有：插件套装得更快、更小）

- **共享界面零件改成「壳统一供给」**：过去每只插件的包里都自带一份壳的按钮 / 下拉 / 角标等零件（包因此臃肿，样式各存一份、壳改了也不跟），现在构建时不再打进插件包——运行时由壳供给**同一份实例**。⇒ 以后壳改一处组件样式，**所有插件同屏同时变**，不必等每只插件各发一版。
- **四只官方插件已换轨重发**（文件树 / 串口监视器 / 市场 / 设置）：包体分别小了 **80.5% / 72.0% / 90.5% / 88.1%**（四仓合计 2,440,737 → 379,202 字节），插件源码**一行没改**，行为与改前同款。
- **对作者的含义（已写进两棵作者面文档）**：`@linkdesk/ui` 版本从此**与壳同号锁步**（本版 = `0.2.13`；`npm i @linkdesk/ui@latest` 拿到的就是当前壳的那条线）；⛔ 不要在插件里 `import` 它的 css（SDK 新判据腿 `linkdesk/no-ui-css-import` 判红，无豁免）；壳对作者的**三条承诺** = 只加不删 / 行为改走新名字 / 样式跟着壳走，每条都有机械门禁兜着。
- 作者轴同批真发：`@linkdesk/ui` **0.2.13**（重锚号，与壳同号）· `@linkdesk/plugin-sdk` **0.1.41** · `@linkdesk/plugin-docs` **0.1.24** · `create-linkdesk-plugin` **0.1.11**。

## v0.2.12（2026-09-18）

🧭 **给「旧插件在新版本上还能不能好好用」装上了第一件常驻机械读数**（对普通用户暂无可见变化——界面一个字没动）

- 平台承诺「旧插件在新版本上仍然能跑」。本版壳里多了一个**只读的兼容读数面**：对每只插件**自动算出**它跟当前版本的搭不搭——「插件喊的名字宿主还有没有」（悬空名）＋「它要的最低主软件版本」＋「插件最后发版日 vs 当前壳构建日**两个真日期比大小**」（**不设任何「超过 N 天」式的阈值**——时间只做事实展示）。算不出就读「暂时读不到」，⛔ 不猜不冤枉。
- 本版只铺机器面（判据单点在壳，第三方市场插件不各自复刻口径）；**界面上的显示在下一版落地**。
- 作者轴同批：`@linkdesk/plugin-sdk` **0.1.39**（接口速查表与开发用 mock 随新面再生成；发版等用户点头）。

## v0.2.11（2026-09-18）

🔧 **修好一处「先更新软件、再更新插件」时外观设置不搬家的毛病**（症状：主题 / 配色 / 图标集看起来回到了默认，设置文件里其实还留着旧名字）

- **病根**：v0.2.10 那版的外观 id 搬家（配置版本 12）**只在插件已经就位时**才搬得动。**先更壳、后更插件**的机器上，
  那一步在它唯一一次运行里一个键都搬不动，而版本记账**照样涨到 12** ⇒ 从此不再重试
  ⇒ 用户选的主题 / 配色 / 字号配方 / 背景配方 / 图标集**永远停在旧名字上**（不报错、不打日志，界面看起来就是「回到默认」）。
- **药**：把外观 id 也接进 v0.2.9 就有、原先只覆盖「设置键 ＋ 用户快捷键」的那条**补跑通道**——
  **每次启动对一次账**：插件就位了就搬，没就位就**一个字节不写**。幂等由既有两道自守保证
  （旧值不存在就不产出 / 已经搬过就不再命中）⇒ 连跑一辈子也只有第一次有产出。**更新顺序从此不再是问题。**
- **与原名迁移（版本 6 / 12）并存，不是替换**：已经正常升级过的机器**零变化**（补跑跑完零命中、不写盘、不提升版本号）。
- **插件轴同批**：`@linkdesk/plugin-sdk` **0.1.34**（宿主保留名账定稿随包下发；四条归属判据在插件仓 CI **判红**）
  · `@linkdesk/plugin-docs` **0.1.15**（作者面新增「宿主保留的名字」总表 ＋ 一句话规则）。

## v0.2.10（2026-09-17）

🎨 **官方 10 只主题插件的 26 个外观 id 带上了归属前缀，老用户已选的主题 / 配色 / 图标主题不丢**（对普通用户暂无可见变化——设置页里看到的主题名 / 配色名 / 图标集名**一个字没动**）

- **这一版是「主题族改名」的另一半**：官方 10 只主题插件把**外观 id** 从裸词干改成 `<插件 id>.<词干>`——
  **9 个配方 id ＋ 16 个配色 id ＋ 1 个图标主题 id = 26 处**（动机 = 「宿主保留的名字不许占、凡自己写的名字必须带归属」：
  裸词干 `dark` / `mint-soda` 这类名字留在插件里，迟早跟宿主或别的插件撞名）。
- **名字换了，样子没换**：主题的颜色 / 玻璃参数 / 字体档位 / 背景资源**逐字节未动**，显示名（`name` / `label`）也一字未动；
  改名只动 `"id"` 那一行（机械证明：`git diff` 里每条 id 行新旧仅差归属前缀，其余字符逐字相同）。
  **仍能选、仍跟随、仍能混搭**——改前 / 改后的**主题能力回归（84 步 · CDP 实机）归一后逐字节相等**。
- 🔴 **图标主题 id 本轮纳入**（1.35 评估曾写「本轮不改」，已被 [00 档 §〇c](docs/02-Electron架构/插件生态与发布/01-插件独立构建/非样式命名空间归一化/00-整理档案.md) 撤销）
  ⇒ 新增**第三张**映射表（`ICON_THEME_ID_MIGRATIONS` ＋ `normalizeIconThemeId`）：图标主题是**独立 id 空间**，
  既不进配方栏也不进配色栏（并栏会把「同一插件同时有主题与图标主题」这种形态映错空间）。
- 🔴 **`app.iconTheme` 正是「改名 = 用户可见文字」的那一栏**：主题下拉显示的是配方 `.name`（显示名），
  而图标主题下拉显示的是 **id 原文**（普通 SelectBox）⇒ 老用户升级后会看到图标集那一栏的名字变了。
  **它必须靠迁移改写兜住**——只靠读时归一兜不住（读时归一不写盘）。
- **迁移版本 12**：把盘上 5 个键（主题 / 配色 / 字号配方 / 背景配方 / 图标主题）里的旧 id 逐个改写为新名；
  门禁 = **解析器门控**（新名在册且旧名不在册才映）⇒ **「插件比壳晚到」的机器上恒等、一个字节不动**
  （fail-safe 方向是恒等，不是 fail-open —— 把用户正在用的主题映死是最坏的错）。
- ⚠️ **一处如实登记的真缺陷（留给 1.49）**：外观 id **不在** v0.2.9 那条「改名补跑通道」的射程内
  ⇒ **先更壳、后更插件**的机器上 v12 会被**空烧**（版本号涨到 12、旧值一个没搬，且永不重跑）。
  该形态本机已实测到（复制盘：旧插件 ＋ 新壳 ⇒ 五键原样、`app.schemaVersion` 已记 12）。
- **审计探针补了三条腿**：`audit:plugin-scope` 此前**漏采** `iconThemes[].id` 与 `themes/*.json` 的 `colorways[].id`
  （读数偏小 = **假绿**）⇒ 现补齐并按**空间**（配方 / 配色 / 图标主题 / 哨兵）分别比，不再拿四栏并集比。
- **插件轴同批 10 仓**：theme-aurora-glass 1.0.7 · theme-defaults 1.0.5 · theme-iconset-pastel 1.0.4 ·
  theme-mint-soda 1.0.5 · theme-panorama 1.0.5 · theme-pill 1.0.5 · theme-songti 1.0.5 · theme-terminal 1.0.6 ·
  theme-twilight-forest 1.0.5 · theme-zones 1.0.4。
- **出厂种子同笔跟上**：`theme-defaults` 是本轮唯一**随包**的那只，它的配色改名动了内容 ⇒ 箱内种子
  `theme-defaults` **1.0.4 → 1.0.5**（与 Release 件 sha256 逐字节相同：`b0114dcc89b6…`）；其余 9 只是**纯市场件、仅记账**
  ⇒ `check:bundled-freshness` **6/6 绿**（不收种子就会当场判红：新用户下载软件拿不到第二版插件）。
- **官方目录同批收录**：21 条 → 21 条，**只改本批 10 条主题行**（版本 / 直链 / 时间戳 / 历史拼接），
  非主题 8 条同版未动，第三方与样例行（`hello-linkdesk` · `first-run-setup` · `my-cool-plugin`）**逐字节原样**。
- **边界（没做，如实记）**：不改主题机制（29 号档 P1–P7）· 不动主题实体内容（颜色 / 玻璃参数 / 字体档位 / 背景资源）·
  不动显示名 · 不改 `pluginId`；`theme-defaults` 的宿主兜底交接位 `light` **明文保留**（裁决结果，不是漏做
  —— 登记在宿主保留名账的「约定面」，见 `audit:plugin-scope` 的「顶替宿主兜底外观 id（有证照）」行）。

## v0.2.9（2026-09-17）

🔧 **修掉一条会静默丢用户设置的迁移缺陷：改名「补跑通道」**（对普通用户暂无可见变化——只在"插件比壳晚到"的机器上把用户的值救回来）

- **病灶**：改名的每一步**一生只有一次机会**——「版本号大于当前才跑」是单向前进的，而改名又要先确认**新名字
  已经被声明**才肯搬（不确认就是**把用户的值搬到一个没人读的名字上**，等于迁移自己制造要消灭的那个病）。
  两个条件绑在一起 ⇒ **插件比壳晚到**的机器上，这一步被**空烧**：版本号照涨、键一个没搬，
  用户的旧名字下面那行值**永远留**在那里，而设置页把新名字读成默认——**不报错、不打日志**。
- **这不是假设**：本机实测到（`app.schemaVersion` 已跑满 11，而"自动保存"的用户值仍挂在旧名字下，
  当时装的编辑器插件是还没有新名字的 1.0.11）。触发条件只是**装插件的时机比更新软件晚**，
  任何先更壳、后装插件的用户都会中，且**不可自愈**——重启、重装都不会好。
- **修法**：加一条**不受版本号管**的补跑通道——每次启动**对一次账**：新名字已被声明、而旧名字下面还有用户的值
  ⇒ 搬过去。走的是**同一条迁移逻辑、同一套落盘顺序**（先写新值 ⇒ 确认真的落盘 ⇒ 才删旧键），
  **唯一区别是不碰版本号**（碰了就等于替某一轮把版本烧掉，正是要治的病）。
- **顺序是判据的一部分**：补跑排在版本记账**之后**——待执行迁移在场时先按原语义走完，
  v0.2.7 定下的「先写新值、再删旧键」与「任一失败即原子中止」**一条不动**（既有四条判据全绿）。
- **零写是承诺**：已搬过的机器上，补跑**一次盘都不碰**（旧名字下面没值就不产出）。
  这条用**变异负控**逼过：把"没写过就不产出"那道自守打坏 ⇒ 第二次启动真的多写了一次盘，判据当场红。
- **一处如实登记的发现**：补跑里那句「零命中就返回」**不是判据面**——把它取掉全部用例照样绿，
  因为**空批次本身就是零写**。真正守着"每次启动零写"的是键存在性自守。⇒ 打坏要打**真正决定行为的那一格**
  （负控三态实测：取掉补跑调用 → 红；打坏"新名字已声明"门禁 → 红；打坏键存在性自守 → 红）。
- **边界（没做，如实记）**：补跑只覆盖设置键与用户自定义快捷键两处；工作区级的设置**不在射程**
  （壳内没有任何写入点往那一层写，今天无受害者）。

## v0.2.8（2026-09-17）

🔧 **三只官方插件改了名，老用户存的值不再丢**（对普通用户暂无可见变化——壳内新名与旧名都能认）

- **这一版补上"改名的另一半"的第三次、第四次、第五次**：v0.2.7 造好的迁移基建，这一版**真正用在三只插件上**
  （编辑器 `files.autoSave` → `editor.autoSave`、串口监视器 2 个上下文旗子、市场 6 个上下文旗子）。
  若只改插件不改这里，用户在设置里调过的"自动保存"会**静默回默认**——名字换了，值留在旧名字下面找不到。
- 🔴 **每轮清账都必须补一个新版本号，这是机制不是特例**：迁移只跑「版本号大于当前」的那几条。用户盘上
  已经写到 v8 了，**这一版没有 v9/v10/v11，改名就等于丢数据**——而且是**跑得干干净净、零报错**的那种丢。
- 🔴 **修掉一条"终值够大 ≠ 某步存在"的假判据**：三只插件共用同一个迁移体，而版本标志会被**一步推到最高**——
  于是"跑完后版本 ≥ 9"在 **v9 没登记**时**照样成立**。原判据因此**恒绿**。现改为**直接点名登记表**：
  「v9 必须在册」，摘掉登记行当场红（负控三态实测：原样绿 → 摘行红 → 还原绿）。
- **上下文旗子这类名字没有编译期保护**：它们只被 `when` 条件**按名字查表**读，没有任何引用点会因拼错而报错
  ⇒ 漏改一处 = **按钮或菜单项凭空消失，且不出声**。三只插件的 set 点与读点已**成对核过**（市场那只
  6 个旗子 ↔ 齿轮菜单 7 个条目，机械对齐）。
- **一处"没做"也如实记**：另有四只插件（语言包 ×2、Python 语言定义、图标主题）经**逐面复量确认无需改名**，
  结论与其证据（含"为什么这些名字不该加前缀"）已写入清账档——**不是空跑，不是静默跳过**。

## v0.2.7（2026-09-17）

🔧 **改名迁移基建：旧名字的用户数据不再丢**（对普通用户暂无可见变化——官方仓尚未改名）

- **这一版是"改名的另一半"**：前几轮定下了"名字该怎么改"，这一版回答"**改完之后，用户已经存在机器上的
  旧名字怎么办**"。此前这个答案是不存在的——**名字一换，用户存的值就静默消失**（设置回默认、自定义快捷键
  变死键、主题跳回默认），而界面上**不会有任何提示**。这是本轴最重的一种伤害。
- **三处落点，一处不漏**：① **19 个设置键**（`settings.json`）② **外观 id** ③ 🔴 **用户自定义快捷键**
  （`keybindings.json`）。第三处**最容易漏也最贵**：它不在 `settings.json` 里、**没有枚举兜底**，
  漏了就**静默变死键**——用户按下去没反应，也不报错，只能自己怀疑是不是记错了。
- **一次搬家，不是长期兼容**：迁移在启动时按版本号**只跑一次**（`app.schemaVersion`），跑完即失效；
  键位的 `command` 与 `when` 子句一起改写（`when` 里的旗子名同样会被还原）。
- 🔴 **修掉一个会真丢数据的顺序缺陷**：迁移原本是「先删旧键、后写新值」。落盘失败时（磁盘满 / 权限 /
  进程被杀）`StorageService` 对文件写错误是**吞掉只 warn**，于是调用方以为写成功了、接着把旧键删掉
  ——**新值没写、旧值被删**。现改为**先写新值 ⇒ 确认真的落盘 ⇒ 才删旧键**；确认不了就整轮中止
  （不删键、不提版本、**下次启动全量重试**）。这个缺陷是**负控逼出来的**，不是读代码看出来的。
- **删旧键失败时的取舍（如实写明）**：此时新值**已落盘**（不丢数据），只是旧键残留一行。版本**不提升**，
  下次启动会重试删除。⇒ 宁可留一个**看得见的残留**，不可丢一个**看不见的值**。
- **零回归**：设置读取 / 键位触发 / 迁移以外的一切行为与上版一致；**全新安装同样标记已迁**（不做重复扫描）。

## v0.2.6（2026-09-17）

🔧 **翻译键「互相覆盖」从此会出声**（对普通用户无可见变化）

- **覆盖了会告诉你（本轴唯一保留的黄灯，刻意不判红）**：插件语言包注册时，若某个键**已经存在**
  ⇒ 一条 `console.warn` 点名**键名 ＋ 语言 ＋ 写入者**。此前这份覆盖是**完全静默**的：用户看不到，
  被覆盖的那一方作者更看不到——**他自己的机器上没装对方插件，一切正常**。
- **只出声、不拦截**：值照常写入（后注册者胜，语义与今天完全一致）。措辞只说「已有同键，来源未知」
  ——宿主**报得出「谁覆盖了」，报不出「原本属于谁」**，不宣称做不到的事。
- 🔴 **为什么不把它做成红灯**：i18n 键**可以合法住在应用级字典**——官方 `settings` 插件的 254 处
  `t()` 调用**一个键都不在它自己的仓里**（全住 `lang-defaults`）。插件仓里看不到宿主的字典、也看不到
  其余插件，「你的键撞了别人」**在作者仓里永远判不出来**；做成拦截 = 必然误报，而误报会让真正该拦的
  规则失效。⇒ 这是**结论，不是遗漏**。
- **今天真实重合有多少（如实报）**：官方各仓 414 个插件键与 `lang-defaults` 有 **65 条重合**，其中
  **3 条译文已经不一致**（例如 `命令`：宿主 `Command`／`serial-monitor` `Commands`）——用户看到的
  究竟是哪条，**取决于插件加载顺序**。
- **作者面文档**：contributes 规范的 `contributes.i18n` §3.9 新增「桶键命名建议」——**建议**给键加
  归属（`serial-monitor.打开端口`），并**明写它不是强制及其原因**。🔴 **不加前缀的合法情形**同步写清：
  `.py` / `.ts` 这类**扩展名**与 `zh` / `en` 这类**语言码**不是「没主」，是**本就不该有主**。
- **零回归**：翻译能力（中英切换 ／ `contributes.i18n` ／ `lang-defaults` 键命中）逐项与上版一致；
  卸载时的整份重建语义原样保留。

## v0.2.5（2026-09-17）

🔧 **插件的「状态旗子」也有了归属规矩**（对普通用户无可见变化）

- **新增保护（作者面 lint）**：插件设了**宿主专用**的状态旗子（`activeEditor` / `editorCount` /
  `editorHasSelection` / `inputFocus` / `sidebarPosition` / `updateActionable` / `updateButtonLabel`）
  ⇒ **报红点名**。占它的真害是**改写宿主菜单与命令面板的显隐条件**，而两侧都不报错——用户只看到
  「菜单项莫名其妙不见了」。
- **新旗子命名建议（黄灯，只提示不拦）**：新旗子以插件身份打头（`<pluginId>.<名字>`）。存量官方各仓有
  23 个旗子不合此规——**它们的改名由壳侧统一安排（后续版本执行），既有插件一行都不用改**。
- **宿主公开约定面（不是占用）**：`settingKey` / `settingValue` / `settingType` / `settingScope` 这四条
  是齿轮菜单的**约定位置**，谁设它都**不判红**（只登记）——`settings` 官方插件正是它们的正当使用方。
  账与判据**分成两段**就是为了这一步：合成一段会让官方插件当场假红。
- **运行时的处置与设置键/外观 id 不同（只出声、不拒绝）**：经 IPC 写宿主专用旗子 ⇒ 一条点名日志 ＋
  **值照写**。理由是结构性的——旗子是**状态写**不是**注册**（同名被两方先后写、后者覆盖前者是正常行为），
  且 `contextKey:set` 过 IPC 时**只带 `[key, value]`、不带写入者身份** ⇒ 「先者保留」在这个面上**做不到**。
  **真正的保护是上面的静态 lint**（带身份、编译期报点），运行时那道只是第二张网。
- **修一个假绿的漏报（本版头号缺陷）**：生成器读宿主 `when` 表达式时会在**第一个单引号处截断**——
  `when: "settingKey == 'x' && myFlag"` 只读到 `settingKey`，`myFlag` **静默丢失**（账少一条、门禁显示为绿）。
  已改为**按引号配对取完整表达式**，并把比较值（`== 'left'` 的右值）的过滤**显式**做掉——此前是靠正则出错
  侥幸达成的，现在写在明处、可自测。
- **作者面**：两棵树新增「宿主旗子保留表」（两段：禁设 / 约定面）。

## v0.2.4（2026-09-17）

🔧 **主题 / 配色 / 图标集的 id 也有了「归属」规矩**（对普通用户无可见变化）

- **新增保护（壳运行时）**：插件的主题（配方）id、配色变体 id、图标主题 id 若**顶替宿主的兜底 id**
  （`dark` / `light` / `dark-fallback` / `default`）⇒ **这一条被拒注册**（不进列表、不生效）＋ 一条点名日志；
  **插件照常装上**——拒的是这条外观，不是你的插件（不抛错：抛错会让整只插件装不上，比现状更坏）。
- **新增保护（跨插件同名）**：两个插件声明同一个外观 id ⇒ 归**先注册者**（后到者被拒 ＋ 日志点名双方）；
  此前是后注册者**静默顶掉**前者，用户看到的主题会随插件加载顺序变。
- **唯一的例外（按 id 记「证照」）**：官方主题包 `theme-defaults` 是宿主的亮色兜底的**正式实现者**，
  它声明 `light` 是合法的（静默上位）；换个插件声明同一个 `light` ⇒ 照拒。
- **新 id 命名建议（黄灯，只提示不拦）**：新外观 id 以插件身份打头（`<pluginId>.<名字>`）。存量 25 个官方
  外观 id 不合此规——**它们的改名由壳侧统一安排（后续版本执行），既有插件一行都不用改**。
- **为改名轮做的准备（本版已生效）**：读配置时，主题 / 配色 / 混搭来源的旧 id 与新 id **两种写法都认**，
  并带一版配置迁移（旧落盘值只在「新名字已经存在、旧名字已经消失」时才改写，避免把正在用的主题映坏）；
  旧 Profile 的切换校验同样按这套口径判等。⇒ 改名轮落地时，**用户无需任何操作**。
- **插件作者侧**：`@linkdesk/plugin-sdk` 新增第三条归属检查腿 `check-appearance-ownership`（编辑器和 CI 都会跑），
  本地就能看到「这个外观 id 是不是你的」。同版更新作者面文档（中英两棵树）。

## v0.2.3（2026-09-17）

🔧 **配置键的「归属」也上了规矩：插件的设置项不许占用宿主的名字**（对普通用户无可见变化；对插件作者是纯加法保护）

- **新增保护（壳运行时）**：插件在 `contributes.configuration` 或 `contributes.configurationDefaults` 里用了宿主的
  `app.*` 键 ⇒ **这一个键被拒登**（设置页不出现、不生效），并给一条明确日志告诉你改成什么名字；**插件照常装上**
  ——拒的是这一个键，不是你的插件（不抛错：抛错会让整只插件装不上，比现状更坏）。为什么要有这道闸：宿主的设置面
  （主题、外观、语言、更新…）都在 `app.*` 下，插件占了它就会顶掉宿主的生效值，而**两侧都不报错**——用户看到的值
  与软件实际行为不一致。
- **新增保护（同名键的唯一归属）**：两个插件声明同一个键 ⇒ 归**先注册者**（后到者的这一个键被拒 ＋ 日志点名双方）。
  此前是后注册者**静默胜出**——用户改一个设置，另一个插件的行为跟着变。
- **新键命名建议（黄灯，只提示不拦）**：新键以自己的插件身份打头（`<pluginId>.<名字>`，只换第一段）。存量有 19 个
  历史键不合此规，它们的改名与迁移由壳侧统一安排，**既有插件一行都不用改**。
- **`pluginId` 新增三个禁用名**：`app` / `appearance` / `update`（宿主的三个身份）＋ `ldk-` 前缀（内部保留）。
  用它们当插件身份 ⇒ 冲突检测永不响、卸载时摘掉宿主自己的设置组。
- **宿主保留名账扩宽**：配置键家族 28 → 35 条（含宿主**已退役**的旧键——退役键不腾位：老 `settings.json` 里可能
  还留着值，宿主升级时的迁移代码仍会读它）。
- **同步发** `@linkdesk/plugin-sdk@0.1.31`（新增配置键归属判据 ＋ schema 的 `pluginId` 三禁）与
  `@linkdesk/plugin-docs@0.1.11`（作者面文档：两个配置贡献点的键归属规矩 ＋ `pluginId` 三禁与报错形态，中英两棵树）。
- **为什么走 patch 位（0.2.2 → 0.2.3）**：0.x 阶段一切向后兼容变更走 patch 位——实测 18 只官方插件对宿主保留面的
  占用为 **0**（声明键 47 个，交集 0；`pluginId` 交集 0；`third-party/` 空），第三方也零占用 ⇒ 已发布插件不需要改任何东西。

## v0.2.2（2026-09-17）

🔧 **插件命令的「归属」改成按身份取，不再按名字猜**（对普通用户无可见变化；对插件作者纯加法）

- **修复（三处同源根因）**：插件命令的归属此前一律按**命令 id 的第一段**推（`explorer.newFile` ⇒ 认成 `explorer` 插件的）。
  这在两种真实形态上会认错：① 插件借了别人的前缀（`file-tree` 插件注册的 `editor.selectForCompare`
  一直被算到 `editor` 插件头上）⇒ 卸载时按前缀整片删会**误删他人命令**；② 两个插件注册同一个 id ⇒
  后者**静默顶替**前者、只留一行警告。现在归属按**身份**取：先查插件声明的命令表，再看注册方有没有
  显式申报，两条都拿不到才退回名字推定；**异归属注册同一个 id 时不再顶替**，改为拒绝覆盖并在日志里
  点名双方（不抛错——抛错会让整只插件装不上）；注销只摘**真属主的**命令。
- **顺带修掉一个连带毛病**：借前缀的命令在池侧「找不到就激活属主插件」时，此前会去**导入不相干的插件**
  （`editor` 那一次）——现在拿的是同一个真属主。
- **新增（作者面，纯加法）：`registerCommand(id, handler, { pluginId })`**——命令不在 `plugin.json` 声明表里、
  名字又不带自己前缀时，作者可显式申报真身份。**声明过的命令不必填**，老插件**零改动**（不填即走原来的
  名字推定）。同步发 `@linkdesk/contracts@0.1.18` 与 `@linkdesk/plugin-sdk@0.1.29`（后者新增命令/协议 id
  归属判据 ＋ 宿主保留名账，先黄灯后收紧）。
- **给用户的净效果**：**操作体验零变化**——命令面板、右键菜单、快捷键的触发结果与取值都不变，
  只是归属记账变准了。
- **为什么走 patch 位（0.2.1 → 0.2.2）**：0.x 阶段一切向后兼容变更走 patch 位——不改贡献点 schema、
  不改用户数据格式、已发布插件一行都不用改（新字段可选，缺省即旧行为）。

## v0.2.1（2026-09-16）

🔧 **一处 2px 的对齐修复**（命令面板的 `>` 前缀）

- **命令面板（`Ctrl+P` 那类浮层）输入行里的 `>` 前缀**：左内边距 `14px → 16px`。
  它此前比面板内列表项、空态的文字左缘（都在 `16px`）**多错 2px**；改后整个面板共用同一条左槽线。
- **对用户**：那个 `>` 字形**右移 2px**。没有布局、字号、颜色、交互或功能变化。
- **为什么要动**：这是**门禁修好后翻出来的真账**——4px 间距网格门禁原先只看三个短手属性
  （`padding` / `margin` / `gap`），**看不见 `padding-left` 这类单边／逻辑属性**，所以它一直待在射程外；
  本轮把门禁扩到「三个属性族」后它当场现形。设计稿（E3.5 命令面板美化）里写的就是 `14px`，
  **落 `16px` 是门禁逼的机械拧值**（对齐 16px 左槽），与 `AboutView` / `ReleaseNotesPoolView`
  两处当年的同类偏差处置一致——两处文件头都记着同一句话：与设计稿的偏差全是门禁逼的，不是审美选择。
- **顺带**：同一轮里 8 道机械门禁补上了自测并接进 `npm run check`（不影响运行时的用户可见行为）。

> **为什么走 patch 位（0.2.0 → 0.2.1）**：向后兼容的修复——不改任何 API／贡献点／数据格式，
> 已发布插件一行都不用改（对插件作者零影响）。按 0.x 阶段策略，一切向后兼容变更走 patch 位。

## v0.2.0（2026-09-16）

🧹 **内部整理 · 软件提供的样式名全部带前缀，不再有例外**（对插件作者有一处改名）

- **最后两个「光着」的样式名补上前缀**：软件给插件用的输入框工具类，此前是全软件**唯一**一个不带前缀
  的公共样式名（`.input`），现在统一叫 **`.ldk-input`**；设置分组的卡片样式同时改名
  **`.ldk-setting-group`**。此后规矩只剩一条：**软件提供的样式名一律以 `ldk-` 开头**。
- **对普通用户无可见变化**：颜色、间距、字体、圆角一个都没动——界面看起来和 v0.1.66 一模一样，
  只是输入框的样式名换了、规矩从此没有例外。
- **对插件作者是一处改名**：如果你的插件写过 `className="input"`，改成 `className="ldk-input"` 即可
  （样式完全一致，只是名字变了）。官方插件（设置、串口监视器）已在同一批改好，并在 `plugin.json`
  里声明「需要 v0.2.0」——**在旧版软件上会给出明确提示，而不是显示成没样式的输入框**。
- **出厂随包的 6 只基础插件已同步到最新已发布版**（设置 / 插件市场 / 语言 / 基础主题 / 文件树 / 编辑器）——
  其中**设置 1.0.13** 含本次改名适配。新下载软件的用户拿到的是已经适配好的版本，无需自己更新。

> **为什么走 0.x 的 minor 位（0.1.66 → 0.2.0）**：按版本号策略，破坏性变更走 minor 位。本次改的是
> **插件文档里明确承诺过「直接用即可」的一个公共样式名** ⇒ 已发布、且照文档用过它的第三方插件
> **必须改一处类名**才能保持原有外观。故按破坏性计。
