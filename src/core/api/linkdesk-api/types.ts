/**
 * linkdesk-api type domain — split out of linkdesk-api.ts (E5.8#0d.10-9a).
 * Standalone type interfaces (not LinkDeskAPI members): LinkDeskCommand/LinkDeskCommandParam/LinkDeskTheme/LinkDeskLanguage/
 * LinkDeskConfigSchema/PluginListEntry/PluginInstallResult/PluginInfoEntry/PluginListSubset/EnvInfo/
 * FileDecoration/FileDecorationProvider/MenuItemDescriptor/NotificationHandle/PluginToastAction — 15 interfaces verbatim.
 * DialogOpenOptions stays as a path re-export in the aggregator (../../types/ipc/dialogs).
 * Dependency direction: types → ../types (PluginManifest); imported by 10 namespace domain files (they depend on this base, never the reverse).
 */

import type { PluginManifest } from "../types";
import type { ThemeSurface, ThemeBackground } from "../../services/ui/ThemeEngine";
import type { ThemeDomain } from "../../types/theme";

/**
 * Command parameter descriptor — M1 `AI#7`: commands **carry their own parameter descriptions**, returned together with `commands.getCommands()`.
 * Positional semantics: `params[i]` maps **one-to-one by position** to handler arguments (`name` follows the handler's argument name, ⛔ do not invent another) —
 * consumers (menus/plugins/automation) can assemble `executeCommand(id, ...params)` from it without reading source code.
 */
export interface LinkDeskCommandParam {
  /** Parameter name — follows the handler argument name (e.g. `tabId` / `settingKey` / `groupId`) */
  name: string;
  /** Parameter type — converged to four values (object = structured payload; field details go in description) */
  type: "string" | "number" | "boolean" | "object";
  /** Whether required — defaults to `false` (optional) */
  required?: boolean;
  /** One-sentence description of what this parameter is (omitted = the name is self-explanatory) */
  description?: string;
}

/**
 * S3b/T12: return-shape field table entry — **first-level keys** (optionally one nested level via description),
 * ⛔ not a full JSON Schema. Lets the AI compose assertions without trial and error; `doctor` samples real
 * receipts to catch drift. Mirrors manifest `contributes.commands[].returns[]`.
 */
export interface LinkDeskCommandReturnField {
  /** Field name in the receipt */
  name: string;
  /** Field type — e.g. string / number / boolean / object / array */
  type: string;
  /** Whether the field may be absent (defaults to false) */
  optional?: boolean;
  /** One sentence on what this field means */
  description?: string;
}

export interface LinkDeskCommand {
  id: string;
  title: string;
  category?: string;
  /**
   * M1 `AI#7`: what this command **does** — the intent from the user/AI perspective (i18n key = original Chinese text, same convention as title),
   * ⛔ do not restate the command id (the id is already given by the field itself). Optional, purely additive — existing commands may omit it.
   */
  description?: string;
  /** M1 `AI#7`: parameter structure (positionally mapped to handler arguments). Optional, purely additive; omit for commands without parameters. */
  params?: LinkDeskCommandParam[];
  /**
   * AI permission tier (2026-11-24 · AI-safety policy, L2): `true` = user-only command —
   * the AI gateway (`exec` / `notifyAction`) always answers `EPROTECTED`. Omitted = AI-callable
   * (still subject to the policy tier). Purely additive: existing plugins keep current behaviour.
   */
  userOnly?: boolean;
  /**
   * Declared risk level (2026-11-24 · AI permission tiers) — mirrors `contributes.commands[].risk`.
   * S7 merge: host built-in table covers **shell commands only**; a plugin command's risk is its
   * declaration; undeclared ⇒ conservative R2 fallback (never silently allowed). Purely additive.
   */
  risk?: "R0" | "R1" | "R2" | "R3";
  /**
   * S4 reachability — runtime truth from the registration context (pool registration), or the manifest
   * declaration while the command is not yet registered. "entry" = plugin-level (callable with no view open,
   * lazily activated on command miss); "view" = registered by a mounted view instance (needs that view).
   * Additive — describe() surfaces it so the AI can plan without trial and error.
   */
  activation?: "entry" | "view";
  /** S6: async command — exec answers `{pending:true, opId}` and the result is read via `opStatus`. Additive. */
  async?: boolean;
  /** S3b/T12: return-shape field table (manifest `contributes.commands[].returns`) — first-level keys. Additive. */
  returns?: LinkDeskCommandReturnField[];
  /** S3b/T12: request-body example (manifest `contributes.commands[].example`) — request side only. Additive. */
  example?: Record<string, unknown>;
  /**
   * 命令归属（E6#111b 三档判定 ①声明面→②自报→③名字推定）——getCommands DTO 早已携带
   * （AI 桥据此分流壳/插件命令面），本类型补写使契约面与运行时一致。壳命令归属 = `APP_PLUGIN_ID`("app")。
   * Additive — 纯增补，既有消费方不受影响。
   */
  pluginId?: string;
  /**
   * `true` = 不进键盘快捷键页（纯程序性命令 / UI 内部动作——绑键无意义或无独立语义）。
   * 🔴 判据是**元数据**（照 `userOnly` 先例），不是 id 名单——名单会漏：改名即绕过。
   * 缺省 = false（进页）。Additive — 既有插件不声明即行为不变。
   */
  hiddenInKeybindings?: boolean;
}

export interface LinkDeskTheme {
  name: string;
  type: "dark" | "light";
  /** E5.8#50.6: glass/floating texture — theme JSON `surface` (omitted = no glass, no floating) */
  surface?: ThemeSurface;
  /** E5.8#50.6: image background — theme JSON `background` (omitted = no image) */
  background?: ThemeBackground;
  pluginId?: string;
}

export interface LinkDeskLanguage {
  id: string;
  label: string;
  pluginId: string;
}

/** E5.8#50.18: colorway metadata — returned by theme.listRecipes() (elements of colorways[], spec 06 §2).
 *  Preview colors feed the ThemePicker cards; a single-colorway recipe = 1 entry. */
export interface ColorwayMeta {
  /** Colorway id — globally unique (input to theme.setColorway; the app.themeColor dynamic enum stores this) */
  id: string;
  /** Colorway display name */
  name: string;
  /** Preview colors — accent + window background (used to color card badges; the default colorway lacks this token → empty string) */
  preview: { accent: string; bgWindow: string };
  /** 派生极性（2026-11-24）——该配色生效 token 算出的 light/dark；跨明暗标签读它，不读配方声明 */
  polarity: "light" | "dark";
}

/** E5.8#50.18: recipe metadata — returned by theme.listRecipes() (all available recipes + colorways + preview colors, spec 06 §2).
 *  domains = which domains the recipe contributes (basis for mash-up source filtering, spec 10 §2); type = light/dark category. */
export interface RecipeMeta {
  id: string;
  name: string;
  type: "light" | "dark";
  /** 派生极性（首配色）——`type` 为作者 hint；UI 分组/标签一律读它 */
  polarity: "light" | "dark";
  colorways: ColorwayMeta[];
  domains: ThemeDomain[];
}

/**
 * 🔥 Canonical vocabulary for settings control hints (`uiHint`) — the single vocabulary between host declarations and the rendering layer (criterion B).
 *
 * The 14 values = the full set of control shapes the settings page dispatcher can render (same source, case by case, as the switch in the settings plugin's `renderControl.tsx`).
 * ⚠️ `fileAssociationsManager` (added in wave 4) is **not a single control** — it is the mount point for an **entire group of custom views**:
 *   the group owning the key that declares it is rendered by the settings plugin as a "default open-with" manager (competing types / browse-by-plugin sections),
 *   unlike the "inline control" shape of the other hints (see the settings repo's `file-associations-manager/`).
 * Consumers: ① the host's `ConfigurationRegistry.ConfigProperty` (compile-time narrowing ⇒ a wrong declaration turns red on the spot)
 * ② the settings plugin dispatch table ③ the description in the author-facing `plugin.schema.json` (the canonical table shown to third-party authors).
 * ⚠️ **The declaring field itself stays an open `string`** (both `LinkDeskConfigProperty.uiHint` in this file and the author-facing schema)
 *   — third-party custom hints are legitimate (E5.7#74 promise, not withdrawn); a hint the renderer does not know ⇒ degrade to **read-only display + title explanation**,
 *   ⛔ no longer falling into an editable fallback (prevents bare strings from punching through the value domain).
 * The runtime list and type guards live in `@linkdesk/ui` (`SETTINGS_UI_HINTS` / `isSettingsUiHint`) —
 * this contract package is a **pure type-generation artifact with zero runtime** and can only carry types.
 */
export type SettingsUiHint =
  | "themePicker"
  | "select"
  | "accentSource"
  | "slider"
  | "image"
  | "fontTone"
  | "fontFamily"
  | "color"
  | "file"
  | "directory"
  | "fontSize"
  | "segmented"
  | "stringList"
  | "fileAssociationsManager"
  | "aiPolicy";

/**
 * Canonical render hint for settings rows (`renderHint`) — three values.
 * `readonly` read-only status row (value comes from the `statusCommand` runtime data source, not from config storage);
 * `action` action button (label = `description`, click runs `actionCommand`); `color` color swatch preview
 * (used by the shell's `app.accentColor` / `app.glassTint`). Same as uiHint: the declaring side stays an open `string`; unknown values degrade.
 * 🆕 Settings row case 2.1 (2026-10-04 · companion-declaration orthogonalization): `readonly`/`action` are shorthands for "the primary control is itself";
 * `statusCommand`/`actionCommand` can coexist with **any** primary control (rendering `[primary control][companion button][companion read-only]`).
 */
export type SettingsRenderHint = "readonly" | "action" | "color";

/** A single property definition in a config schema — E5.8#41.14 🛤 completes uiHint/minimum/maximum/renderHint/dependsOn
 * (the shell's SettingsView renderControl/SettingRow official control switching + dependency show/hide fields, aligned with SettingsView/types ConfigProperty) */
export interface LinkDeskConfigProperty {
  type: string;
  default?: unknown;
  description?: string;
  /** 🆕 Config item short name (D1/D2, 2026-10-04): row-level display name — the settings page row name and the marketplace feature page row render from it (optional).
   *  Value convention same as description: original Chinese text = i18n key; the en translation is supplied by the declarer (plugin repo i18n/en.json / shell-side lang-defaults);
   *  undeclared = render falls back to showing the config key (D2/E1 — zero impact on existing third-party plugins; the export surface only grows). */
  title?: string;
  enum?: string[];
  enumDescriptions?: string[];
  /** Control hint — uiHint takes priority: the declarative control choice in plugin.json (renderControl reads it to switch controls).
   *  For the list of known values see `SettingsUiHint` (canonical); **open string** — third parties may declare custom hints. */
  uiHint?: string;
  /** Numeric lower bound — min validation for numeric uiHint controls */
  minimum?: number;
  /** Numeric upper bound — max validation for numeric uiHint controls */
  maximum?: number;
  /** Render hint — renderControl's second criterion (known values see `SettingsRenderHint`: action action button / readonly read-only status row
   *  / color swatch preview). **Open string** — unknown values degrade to read-only display. */
  renderHint?: string;
  /** Monospace restriction — only meaningful for uiHint "fontFamily". true/omitted = list monospace families only (editor fonts); false = all font families (UI fonts). E5.8#50.20 */
  monoOnly?: boolean;
  /** Dependency condition — this item shows only when the config value of dependsOn.key === value (SettingRow reads it to show/hide the whole row) */
  dependsOn?: { key: string; value: unknown };
  /** Dynamic dropdown data source — read when uiHint is "select" (calls theme.listRecipes() at render time, E5.8#50.23).
   *  "theme.colorways" = colorways of the active recipe (app.theme) (options carry preview swatches);
   *  "theme.sources" = mash-up sources (filtered by optionsFromDomain over RecipeMeta.domains). */
  optionsFrom?: string;
  /** Mash-up source domain filter — when optionsFrom is "theme.sources", filters RecipeMeta.domains by this domain (the six domains of spec 10 §2) */
  optionsFromDomain?: ThemeDomain;
  /** Button action — runs this shell command on click (triggered by third-party settings UIs via commands.executeCommand).
   *  Settings row case 2.1: **companion declaration** — coexists with any primary control ⇒ the companion button to the right of the primary control (label = `description`). E5.8#50.26 */
  actionCommand?: string;
  /** M4 AI#38.12 (P-2 decision A): runtime data source for read-only status — runs this shell command at render time to fetch the value
   *  (returns a string; the display wording is assembled on the command side). The value comes from the command, not from config storage — a general capability any plugin can use.
   *  Settings row case 2.1: **companion declaration** — coexists with any primary control ⇒ the companion read-only to the right of the primary control (reuses the read-only base's polling). */
  statusCommand?: string;
  /** 2026-11-23: color capability — true = the ColorPicker may edit alpha and emit rgba (glass tints);
   *  false/omitted = opaque only, emits hex (accents etc.). Only meaningful for renderHint "color". */
  allowAlpha?: boolean;
  /** E5.8#50.26: disable condition for renderHint "action" buttons — disabled when all {key,value} pairs match the current config values */
  actionDisabledAll?: Array<{ key: string; value: unknown }>;
  /** E5.8#78: secondary heading within a group — SettingsView groups keys with the same group under a subheading; without group it stays flat (zero intrusion) */
  group?: string;
  /** E5.8#77: numeric unit — value-label unit for uiHint "slider" ("×" / "px"; empty = bare number) */
  unit?: string;
  /** 2026-11-24 semantic ownership: host asset domain registry key (e.g. "appearance") — the domain source of host asset actions.
   *  The UI forwards this value verbatim to `appearance.pickImage`; ⛔ it never holds a domain literal (replace the UI plugin and the start directory stays). */
  assetDomain?: string;
  /** 2026-11-24: asset target slot inside the domain (e.g. "app"/"zone") — same directory/filters, only decides which config key the UI writes back. */
  pickTarget?: string;
  /** 2026-11-24: conditional description — when `{key,value}` holds, this text replaces `description`.
   *  Example: `app.themeColor` under `app.appearanceMode="custom"` shows the colors-domain source wording. The UI ⛔ no longer special-cases the key. */
  descriptionWhen?: { key: string; value: unknown; description: string };
  /** 2026-11-24: source-badge activation condition for `sourceKey` (e.g. appearanceMode="custom"). Without it the slot derives no "mix" source; the UI ⛔ no longer holds the `"custom"` literal. */
  sourceActiveWhen?: { key: string; value: unknown };
  /** 2026-11-24: the `sourceKey` sentinel meaning "follow theme" (e.g. "followTheme") — the second condition for a mix badge. The UI reads the declaration, ⛔ not a sentinel literal. */
  sourceFollowValue?: string;
}

/** Config schema — key → property definition (index signature kept for existing consumers) */
export interface LinkDeskConfigSchema {
  [key: string]: LinkDeskConfigProperty;
}

/** Configuration contribution entry — the shape returned by configuration.getConfigurationContributions() (E5.8#41.14 🛤 naming).
 * Aligned with the [pluginId, { title, subtitle?, groupDescriptions?, properties }] assembled by the shell's ConfigurationRegistry — third-party settings UIs no longer need casts */
export type LinkDeskConfigurationContribution = [
  string,
  {
    title: string;
    /** 04 内置配置组图标（2026-11-18): group icon = **IconRegistry shared-icon name** (host defaults `app.group-*`; third-party plugins may reference their own contributes.icons name). Optional; absent = nav row renders text only. */
    icon?: string;
    /** M4 AI#38.12 (P-3 decision A): one-line subtitle under the section's main title (optional; undeclared = not rendered, zero intrusion) */
    subtitle?: string;
    /** M4 AI#38.12 (P-3 decision A): one-line small text under each group heading — key = the group's original text (optional, zero intrusion) */
    groupDescriptions?: Record<string, string>;
    properties: Record<string, unknown>;
  }
];

/** Discovery entry — returned by plugins.listAll() (E6#9a: the main process scans all subdirectories of plugins/ directly, replacing the renderer's import.meta.glob).
 *  Plugins installed via bundling/marketplace are not in the source tree — glob cannot discover them; listAll treats the disk as the single source of truth, same surface for dev/prod.
 *  The full manifest is plain JSON data (IPC-serializable); statusBar/contributes etc. travel with the manifest
 *  (#9b: the statusBar entry is derived by the consumer from manifest.statusBar, no separate channel needed). */
export interface PluginDiscoveryEntry {
  pluginId: string;
  /** manifest.entry — the plugin's JS entry (absent = pure-contribution plugin, manifest only, no components) */
  entry?: string;
  /** Full plugin.json */
  manifest: PluginManifest;
  /** E6#7 (1.2-4): the directory contains index.bundle.js = an unpacked SDK-packaged .linkdesk-plugin artifact.
   *  A disk-format fact (not plugin identity — hard constraint 11); a bundle plugin's JS entry is always index.bundle.js (basis for the runtime branch). */
  bundle?: boolean;
  /** E6#7 (1.2-4): disk-location fact — home = code root (app = read-only app plugin root / userData = {userData}/plugins, the user-installed home).
   *  subdir = always null after the 2026-09-05 flattening to a single root (the flat tree's root-direct scan produces no subdirectories; the type keeps null for downstream null-safety). */
  origin?: { home: "app" | "userData"; subdir: string | null };
}

/** E6#7 (1.2-4): returned by plugins.resolveEntry() — sibling of resolvePath (discovery family, not the install handler).
 *  The pool/runtime assembles both dev /@fs and prod linkdesk:// URLs from { root, entry }. */
export interface PluginEntryInfo {
  /** Absolute path of the plugin directory (forward slashes); null = plugin does not exist */
  root: string | null;
  /** Entry file name — bundle → "index.bundle.js"; source → manifest.entry (default "src/index.tsx"); none = null */
  entry: string | null;
  /** Whether the directory contains index.bundle.js (bundle-format fact) */
  bundle: boolean;
}

/** Plugin list entry — returned by pluginManager.list() (manifest subset serialized by the main process).
 *  E5.7#98: Partial<PluginManifest> was too wide (component and other fields unreachable over IPC) — narrowed to the
 *  7 fields actually serialized by the IpcBridgeHandler.handlePluginsCall "list" branch, consumed by the marketplace.
 *  E5.8#15.5: pendingReason — the reason a plugin is parked for missing dependencies ("waiting for dependency: xxx"); undefined = not parked.
 *  A value = the plugin is installed but its dependencies are not ready (PENDING); list/detail show a waiting state. */
export interface PluginListEntry {
  pluginId: string;
  manifest: PluginListSubset;
  /** Parked reason for missing dependencies — the marketplace shows a PENDING badge + a detail hint bar (E5.8#15.5) */
  pendingReason?: string;
  /** E6#73j (G6): where this plugin **lives** — `true` = in the user-installed home (`{userData}/plugins`), replaceable by a downloaded package.
   *  `false` = the read-only app root (bundled ship-with-package plugins / plugins installed from a directory source) — the update flow necessarily throws "not in the user install area" for it,
   *  and the marketplace **must not** render "update to vX" (a dead button that fails on click; including the 8 official bundled plugins).
   *  The single source of the criterion = `isPluginUpdatable` (a disk-residence fact, not plugin identity — hard constraint 11). */
  updatable?: boolean;
}

/** E5.7#81: install result — on success:false, error is the failure reason (in Chinese; validation / version conflict / copy failure).
 *  Install progress events: events.on("plugin:installProgress", ({ stage, pluginId, message }) => ...)
 *  stage: validating | copying | loading | done | error
 *  E5.7#83: load/unload broadcast (shell loader → the single Pool):
 *  events.on("plugin:installed", ({ pluginId, version, reason }) => ...) reason: install | reinstall
 *  events.on("plugin:uninstalled", ({ pluginId, reason }) => ...) reason: uninstall */
export interface PluginInstallResult {
  success: boolean;
  pluginId?: string;
  version?: string;
  needRestart?: boolean;
  error?: string;
  /** R4-1.3（I21/#24 壳侧·正典 09 §三·补3）：安装门拦下——**不是失败是缺许可**。true = 该条目声明了
   *  pricing.model 而壳侧权益存储无有效许可（消费方据此开许可弹窗，⛔ 不走失败红字分支）。 */
  licenseRequired?: boolean;
  /** E6#73q (archive 18 §V I.6-7): the third terminal state — **installed but missing dependencies** (it is installed, shows in the list, but is unusable).
   *  When true, success is also true (the files really did land on disk), but consumers **must not** render it as "✓ installed" — that would be lying.
   *  The job row shows "installed but missing dependencies: {name}". */
  parked?: boolean;
  /** E6#73d: the user clicked "Cancel install" on the panel — **not a failure** (`success` being false just means "the install did not happen").
   *  Consumers **must not** take the failure branch off this (no error toast, no [Retry] push, no red row) — the user actively stopped it, intent already expressed;
   *  reporting the error again would weaponize the user's own decision against them. The job row is **removed entirely** by the queue side (no ✗ rendered). */
  cancelled?: boolean;
}

/** E6#73q: install request-side identity — the job table dedupes by pluginId and job rows need display names, but only the pool side knows both
 *  (the display name today exists only in the pool-side catalog store; the shell cannot get it).
 *  jobId is **not here**: it is a product of the shell-side job table (single producer); the pool side claims it from the `plugin:installJobs` broadcast. */
export interface PluginInstallRequestOpts {
  /** Ledger source (the source of add); defaults to user */
  ledgerSource?: "user" | "marketplace";
  /** Plugin id — the job table's dedup key + the pluginId in the broadcast payload; pass it if the pool-side catalog entry is known */
  pluginId?: string;
  /** Display name — job row text; falls back to pluginId when omitted */
  displayName?: string;
  /** Job origin — row = one user action (user, default); dependencies dragged in by a plugin (dependency) hide inside that row */
  origin?: "user" | "dependency";
  /** P1（spec §七）：期望的包 sha256（小写 hex）——壳在**下载后、解压前**校验，不符即删包拒装。
   *  壳自己的确认链（`plugins.requestInstall`）必带；市场/手装可缺省（过渡期「未校验」不阻断）。 */
  sha256?: string;
  /**
   * R4-1.3（I21/#24 壳侧·正典 09 §三·补3）：目录条目的 pricing 声明随行——**声明进数据层、裁决进壳**（05 §三·4）。
   * 调用方（市场插件）把它读到的条目 pricing 原样带上；壳安装门见 model 存在即查壳侧权益（licenses），
   * 无有效许可 ⇒ licenseRequired 拦下。缺省/不带 = 免费（现状行为零变更）。
   * ⚠️ v1 边界（09「边界与代价」自认）：无服务器 ⇒ 调用方可不带 ⇒ 深度对抗强制留 B3——本门保证的是
   * 官方面不漏门 + 权益与门都在壳（市场被整体替换也绕不过门的存在）。
   */
  pricing?: { model?: string };
  /**
   * E6#73o: dependency resolution catalog — when passed, **missing** dependencies in this plugin's `requires` are
   * auto-installed first by the shell **within the same install job** (inline recursion, no second slot — dependency resolution reuses updateCheck against this catalog for the latest direct link).
   * Omit = behavior identical to today (parked on missing dependency). Resolution radius = this catalog (the shell has no built-in catalog URL).
   * Design decision: see the repo-internal design dossier on dependency-chain auto-install for the plugin marketplace (Chinese docs tree, ledger anchor preserved above).
   */
  catalogUrl?: string;
}

/** E6#73c: job identity for install progress — travels with the shell-side `installPlugin` call into the main process's fs/net segment (download/extract);
 *  the main-process segment uses it to write `plugin:installProgress` events back to the **specific job/plugin** (the "event-side backfill" of archive 18 §V I.6-3).
 *  Previously the download/extract events carried **no identity at all**; with parallel installs the percentages poured into the same row; at N=1 correctness was accidental via "assign to the active session".
 *  `jobId` is a product of the shell-side job table (single producer, see install-queue.ts) — the main process only forwards it; it neither generates nor persists it. */
export interface PluginInstallJobRef {
  jobId: string;
  /** Carried along when the pool-side request already has an id — the download segment uses it to attribute progress to the specific plugin (a package stream that only yields an id after extraction carries only jobId) */
  pluginId?: string;
}

/** E6#11c/#13b (segment B): update result — the update extension of PluginInstallResult.
 *  upToDate = the catalog answered directly that it is already the latest (success:true but not "an update happened" — the UI shows "already up to date", not a red error);
 *  currentVersion travels along for toast/log display of vOld→vNew. needRestart is always true (the bundle module cache needs a restart to activate). */
export interface PluginUpdateResult extends PluginInstallResult {
  /** On-disk version before the update */
  currentVersion?: string;
  /** Already the latest after checking the catalog (no replacement happened this time) */
  upToDate?: boolean;
}

/** E6#13b (segment B): returned by pluginManager.checkUpdates — the main process fetches the catalog + compares semver (the shell passes current; the shell is the ledger/disk owner) */
export interface PluginUpdateCheckResult {
  current: string;
  latestVersion: string;
  downloadUrl?: string;
  update: boolean;
}

/** R4-1.2（I16·正典 09 §三·补2）：本地安装失败回执 reason——五类封闭集合 */
export type PluginLocalInstallReason = "bad-manifest" | "unsafe-id" | "essential-forbidden" | "exists" | "io";

/**
 * R4-1.2（I16·正典 09 §三·补2）：`pluginManager.installFromDirectory(path)` 回执。
 * 输入 = 含 plugin.json 的单插件文件夹，或 .linkdesk-plugin 离线包（解压走包安装流同一路）；
 * 落盘 = {userData}/plugins/<pluginId>（用户安装家，与网络安装同路：账本 → 注册 → lifecycle，⛔ 不旁路）。
 * `reason` 封闭五类（09 正典）：bad-manifest＝plugin.json 缺失/不可解析/缺 version；unsafe-id＝pluginId
 * 形状不合法（SAFE_PLUGIN_ID）或撞宿主伪身份；essential-forbidden＝本地/第三方不得自封重要型（只有随包件可声明）；exists＝同 id 已装
 * （调用方确认覆盖——先卸载再装）；io＝复制/解压/磁盘失败。成功面附带 version/parked/needRestart 透传。
 */
export interface PluginLocalInstallResult {
  ok: boolean;
  pluginId?: string;
  version?: string;
  reason?: PluginLocalInstallReason;
  /** loadInstalledPlugin needRestart 透传（同会话曾加载过 ⇒ 池缓存旧 bundle） */
  needRestart?: boolean;
  /** 已落盘但缺依赖（loadPlugin park）透传——文件在、不可用 */
  parked?: boolean;
}

/* ── P1 插件安装/更新确认——契约面已拆到 ./install（体积门禁 800 行；本处只 re-export，⛔ 别写回来）── */
export type {
  PluginSourceIdentity,
  PluginInstallDisplay,
  PluginInstallRequest,
  PluginConfirmReason,
  PluginConfirmItem,
  PluginConfirmSummaryRow,
  PluginConfirmGroup,
  PluginConfirmRejected,
  PluginConfirmPlan,
  PluginUpdatePolicy,
  PluginSourceTrustEntry,
  PluginInstallConfirmResult,
  PluginUpdateBatchResult,
  PluginInstallPrepared,
  PluginInstallCommitResult,
  PluginInstallConfirmLabels,
  PluginConfirmViewPayload,
} from "./install";
/* ── R4-1.3（I21/#24 壳侧·正典 09 §三·补3）：许可与权益（licenses 命名空间）── */

/** 许可密钥签名载荷——kit `sign-license`（棒 11）签什么、壳就验什么（09 正典三字段，⛔ 不私加必填项） */
export interface LicenseKeyPayload {
  /** 授权目标插件——payload 自描述（verify 只吃 key 也能知道为谁授权） */
  pluginId: string;
  /** 机器指纹（`env.machineFingerprint`，sha256 前 16 位）——可选：不带 = 不绑机器 */
  machine?: string;
  /** 过期时刻（unix 秒）——可选：不带 = 永久 */
  exp?: number;
}

/** 验签失败原因——封闭集合（消费方照原因出文案；⛔ reason 存在时 valid 恒 false） */
export type LicenseVerifyFailureReason =
  | "bad-key-format" // 密钥串不是 v1.<payload>.<sig> 形状 / payload 非 JSON / 缺 pluginId
  | "bad-public-key" // publicKey 解不出 Ed25519 公钥（作者块字段缺失或损坏）
  | "bad-signature" // 签名对不上（密钥被改/公钥不是签发者）
  | "expired" // 载荷 exp 已过
  | "machine-mismatch"; // 载荷绑机器 ≠ 本机指纹

/**
 * licenses.verify 回执——valid=true 时壳已把权益写入壳侧存储（licenses.json）；
 * valid=false 时 failureReason 必带、pluginId/exp 尽力回带（解出多少带多少）。
 */
export interface LicenseVerifyResult {
  valid: boolean;
  pluginId?: string;
  exp?: number;
  /** 载荷带 machine = 签发者绑了机器（记录留痕用） */
  machineBound?: boolean;
  failureReason?: LicenseVerifyFailureReason;
}

/** 权益记录——壳侧 licenses.json 一条（09 §三·补3：权益记录住壳，市场被整体替换仍在） */
export interface LicenseEntitlement {
  pluginId: string;
  /** 载荷 exp 透传（undefined = 永久）——临期/过期徽标与安装门失效判定都读它 */
  exp?: number;
  /** 验签时载荷是否绑机器（留痕；本机指纹不落盘明文存——记录只记「绑没绑」） */
  machineBound?: boolean;
  /** 验签通过时刻 ISO */
  verifiedAt: string;
}

/** Disabled/uninstalled list entry — the serialized shape of loader getDisabledPluginInfo/getUninstalledPluginInfo (a further subset of PluginListSubset)
 *  E6#30.5b: the essential flag passes through — list() EXCLUDES disabled plugins; the disabled-state detail page's uninstall button honors E6#18 "no uninstall button on the detail page for essential:true"
 *  and essential can only be obtained here (read from the cached manifest; a purely additive optional field, zero regression).
 *  E6#106: + four icon fields (icon/iconSource/marketIcon/marketIconSource) — the **same precedent as #65a adding an icon channel to list()**.
 *  Disabled rows previously had to fall back to the catalog entry for art, but the catalog entry's icon had changed to an absolute URL (the not-installed shape) ⇒ a disabled row
 *  (even though the plugin is still on disk) would silently start pulling remote art, breaking offline. After the channel was added the resolution order is unified with the other positions: installed first → catalog → default block.
 *  The not-installed list (getUninstalledPluginInfo) is **not** extended: the plugin is no longer on disk, there is no local art to read, and the catalog entry is already the sole source. */
export interface PluginInfoEntry {
  pluginId: string;
  name: string;
  description?: string;
  version?: string;
  essential?: boolean;
  /** E6#73j (G6): the same residence criterion as `PluginListEntry.updatable` — being disabled **does not change residence** (disable only records a list entry,
   *  the catalog stays in place) ⇒ a disabled plugin in the userData home can still be updated, one in the app tree cannot. */
  updatable?: boolean;
  /** E6#106: small UI icon (Type-1 silhouette for icon-bar plugins / Type-2 identity art for the rest) */
  icon?: string;
  /** 🔴 "shared"（04 内置配置组图标 2026-11-18）：按名引用 IconRegistry 共享图标——渲染需注入 sharedIcons 快照 */
  iconSource?: "codicon" | "svg" | "url" | "lucide" | "shared";
  /** E6#106: plugin identity color art (Type-2) — first candidate for row/detail display positions */
  marketIcon?: string;
  marketIconSource?: "codicon" | "svg" | "url" | "lucide";
}

/** Manifest serialization subset of list() — aligned with the projection fields of handlePluginsCall "list"
 *  E6#30.5e/30.6c3: the declared dependency id list (manifest.requires passed through) — the data source for the marketplace's missing-dependency check and the depends-on/depended-on rows
 *  (the dependencies.ts engine runs only inside the shell; consumption goes through the list() projection). No requires = undefined.
 *  E6#65a (archive batch 1 of 14): + icon/iconSource — the data channel for marketplace row/detail icons (the previously self-acknowledged "7-field alignment" trade-off
 *  now needs icons for the marketplace, an expansion of the same channel; see the IpcBridgeHandler/pluginManager.ts list projection sync). */
export interface PluginListSubset {
  name?: string;
  description?: string;
  version?: string;
  essential?: boolean;
  author?: string;
  statusBar?: PluginManifest["statusBar"];
  contributes?: PluginManifest["contributes"];
  requires?: string[];
  // E6#65a (data channel of archive batch 1 of 14): icon/iconSource pass-through — the marketplace gets the plugin icon
  // (the sole manifest data source for row/detail PluginIcon rendering; no icon = undefined → the consumer's default art as fallback).
  // Isomorphic with E5.8#37.9.1: the list() subset keeps picking only UI-consumed fields, never shipping the whole manifest over IPC.
  icon?: PluginManifest["icon"];
  iconSource?: PluginManifest["iconSource"];
  // E6#67 (archive batch 2 of 14, item 5): marketIcon/marketIconSource pass-through — the data channel for the marketplace's display art (cover art).
  // The marketplace consumes "marketIcon ?? icon", picked at the marketplace layer (the shell UI reads only icon, hence list passes through both pairs);
  // no marketIcon = undefined → the marketplace falls back to icon, and if still empty → the default cover.
  marketIcon?: PluginManifest["marketIcon"];
  marketIconSource?: PluginManifest["marketIconSource"];
}

/** E6#78: plugin disk locations — the data source for the marketplace detail page's "open install location / data location" rows.
 *  Resolved in the main process (the pool holds **zero** knowledge of install paths — the renderer gets only results, never assembles paths). */
export interface PluginDiskLocation {
  /** Absolute path of the plugin directory (forward slashes — same convention as `plugins.resolvePath`; consumers use it as a link tooltip and do not splice it themselves) */
  installDir: string;
  /** Plugin data directory — **non-empty only when the plugin actually has data** (directory missing or empty → null).
   *  Same criterion as the VS Code detail page's "cache" row (after `computeSize`, `if (!cacheSize) return` — the whole row is hidden when empty):
   *  a pure-UI plugin is always null; **not everyone has one**, so no empty row is invented. */
  dataDir: string | null;
}

/** E6#78: the two targets of `shell.openPluginFolder` — install directory / data directory */
export type PluginFolderKind = "install" | "data";

/** Environment info — returned by env.get() (assembled by the main process env-handlers) */
export interface EnvInfo {
  appDataDir: string;
  pluginsRootDir: string;
  appPluginsDir: string;
  /** E6#7 (1.2-4): the user-installed package code root {userData}/plugins — the unpack home of .linkdesk-plugin (kept separate from the read-only appPluginsDir root) */
  userPluginsDir: string;
  pluginDataDir?: string;
  pluginCacheDir?: string;
  pluginExportsDir?: string;
  /**
   * R4-1.3（I21·正典 09 §三·补3）：机器指纹——MachineGuid＋主板序列 sha256 前 16 位（主进程组装）。
   * 稳定性：两输入均为装机/出厂即定值（OS 安装时生成的 MachineGuid ＋ 主板烧录序列），重启/换端口不变。
   * 消费方 = 许可验签的机器绑定比对（作者 kit `sign-license --machine` 决定绑不绑）。
   */
  machineFingerprint?: string;
}

/** File decoration — E5.7#60 in-pool local registry. Shape modeled after the plugin API contract §3.24 */
export interface FileDecoration {
  badge?: string;
  tooltip?: string;
  color?: string;
  propagate?: boolean;
}

/** File decoration provider — registered by plugins (registerProvider). Sync-query contract: provideDecoration implementations returning Promise are skipped */
export interface FileDecorationProvider {
  provideDecoration(uri: string): FileDecoration | null | undefined;
  onDidChangeFileDecorations?(cb: (uris: string[]) => void): () => void;
}

/** Menu item descriptor — returned by menu.getItems() (after shell-side when filtering + t() translation + shortcut resolution) */
export interface MenuItemDescriptor {
  command: string;
  label?: string;
  group?: string;
  order?: number;
  when?: string;
  /** The command title resolved by the shell (E5.7#14 display-text iron rule) */
  title?: string;
  /** Display string — the form after formatKeyLabel (e.g. "Ctrl+K Ctrl+T"); ⛔ not the registry's raw string (normalization wedge of case 01, display-text iron rule) */
  shortcut?: string;
  /** E5.8#37.7: the current item's √ mark (single-selection semantics — resolved dynamically by the shell's getItems, same as VS Code's menu current item).
   *  Shared by the position/alignment submenu (the current item of edge/align) and the #37.7.1 view visibility list (visible view items). */
  checked?: boolean;
  /**
   * E5.8#37.7.1: per-item command payload — dynamic menu items (e.g. the panel view visibility list) carry data to the command handler.
   * ContextMenu's context is shared by the whole menu (not per-item); per-item identity (e.g. containerId+viewId)
   * must go through the command payload: executeCommand(id, undefined, ...commandArgs, context) → the shell handler receives args
   * = [...commandArgs, context]. The pool dumb-renders verbatim without interpreting content.
   *
   * 🔴 Menu payload law: `context` is **shared by the whole menu**; an item's identity can **only** travel through this field. Shared components (e.g. `PluginCard`)
   * will always send **their own** `context` ⇒ handlers consuming a shared-component menu must tolerate "`args[0]` is your own payload and
   * **the end** is the shared component's context"; ⛔ do not assume `args[0]` is necessarily your data (unless that slot has no shared context).
   */
  commandArgs?: unknown[];
  /** F14 配套（16 号档 · 2026-11-21）：**进程内注入项**的池侧回调——有值则点击就地在池内执行，
   *  不走壳命令（ContextMenu 分发先查 onSelect 再 executeCommand）。仅 `items` prop 直注形态可用
   *  （wire 菜单 getItems 不能携带函数——跨 IPC 只走 command/commandArgs）。 */
  onSelect?: () => void;
  children?: Array<string | MenuItemDescriptor>;
}

/** Progress notification handle — returned by show() when progress=true */
export interface NotificationHandle {
  /** Update the progress message + optional progress percent (E6#71i: 0-100 determinate bar; omitted = indeterminate animation keeps pushing messages) */
  update(message: string, percent?: number): Promise<void>;
  /** Finish — closes the progress notification, optionally shows a completion toast */
  finish(message?: string): Promise<void>;
  /** Cancel — closes directly, no completion toast */
  cancel(): Promise<void>;
}

/** Notification primary-action button descriptor (E6#13.5 gap K1) — plugins pass actions to notifications.show,
 *  serialized over IPC to the shell; on click the shell executeCommand(command, args) actually runs.
 *  Modeled after VS Code `INotificationAction` (command surface). The button label = the final display text; the shell does not translate again. */
export interface PluginToastAction {
  /** Action id — the plugin-side identifier (unique within one notification); click receipts are by position index; id is for debugging/logs only */
  id?: string;
  /** Button label (final display text) */
  label: string;
  /** true → primary button (accent color); false/unset → secondary text button */
  isPrimary?: boolean;
  /** Command id to run on click — the shell's executeCommand(command, args). The command handler is registered by the plugin itself
   *  (window.linkdesk.commands.registerCommand). No command → clicking the button only closes the toast (no side effects) */
  command?: string;
  /** ...args passed through to the command handler */
  args?: unknown[];
}

/** Light-toast presentation — which surface the entry actually landed on (2026-11-19 改判: one store, two presentations) */
export type ToastPresentation = "toast" | "panel";

/** Light-toast action (toasts.show options.action, 01 contract §2) — the **serializable subset**: pool→shell IPC cannot carry closures,
 *  so the click path is `command`/`args` only (shell executeCommand). The `onClick` slot of the 01 §2 table is the **in-shell same-process** face
 *  (direct pushToast callers); it has no physical carrier on this cross-process surface. Unknown command → click just closes (02 B10, no error). */
export interface ToastShowAction {
  /** Button label — final display text, resolved by the producer (display-text iron rule) */
  title: string;
  /** Command id run on click — executeCommand(command, ...args); unregistered → click just closes (B10) */
  command?: string;
  /** ...args passed through to the command handler */
  args?: unknown[];
}

/** toasts.show options (01 contract §2 verbatim, minus the in-shell-only onClick slot — see ToastShowAction) */
export interface ToastShowOptions {
  /** 必填 — one-liner; >2 visual lines ⇒ auto-degrades to the panel (caller does not decide) */
  message: string;
  /** 去重键 — same key updates the existing entry (B16) instead of adding one; omitted = a new entry each call */
  key?: string;
  /** 缺省 info; ⚠️ error not accepted — auto-degrades to the panel (caller passes it anyway, routing decides) */
  severity?: "info" | "success" | "warning";
  /** 最多 1 个；>1 ⇒ panel（B9）。轻提示的常见形态是无动作 */
  action?: ToastShowAction;
  /** ms，缺省 3000，夹取 [1500,10000]（B15）；≥8000 ⇒ 面板（B14） */
  ttl?: number;
  /** 缺省 true 恒显 severity 图标；显式 false 隐藏（语义由文案承载） */
  icon?: boolean;
  /**
   * 生产者身份（notifications.show 的 source 同款约定，E6#73g）——轻 Toast 不进面板分组，
   * 但 02 表 B20「插件卸载 → 其来源条目立即清除」的**来源键**由此而来；缺省归「其他」桶。
   * ⚠️ 01 契约 §2 表未列此字段（立档时序），此处为 B20 判据的机械前置——与 notifications.source 同形。
   */
  source?: string;
}

/** Light-toast handle — update/dismiss route back to the same entry; presentation reports where it actually landed */
export interface ToastHandle {
  /** 更新同一条目文案（toast 呈现时 TTL 重置；panel 呈现时原位改写） */
  update(message: string): Promise<void>;
  /** 立即关闭 */
  dismiss(): Promise<void>;
  /** 只读：实际落在了哪个面 — 排障与断言用（⛔ 调用方预判降级的那把尺不给他用） */
  readonly presentation: ToastPresentation;
}

/** Compatibility reading request (E6#117) — input to plugins.getCompatibility: plugin identity + catalog-side facts (for uninstalled plugins the caller
 *  supplies them from the catalog entry; for installed plugins the on-disk manifest is the effective value and the main process overrides) */
export interface PluginCompatibilityRequest {
  pluginId: string;
  /** The minimum shell version the plugin requires (carried by the catalog entry; the only source for uninstalled plugins) */
  minAppVersion?: string | null;
  /** The plugin's last release date (catalog `publishedAt`, ISO) */
  publishedAt?: string | null;
}

/** Compatibility reading (E6#117) — the state algorithm lives in one place, the shell's `src/core/compat/compatibility.ts`; this surface provides machine state only,
 *  ⛔ it carries no user-visible sentences (user-facing copy belongs to the marketplace plugin's i18n; the user-facing vocabulary lives in archive 00 §0d) */
export interface PluginCompatibilityReading {
  pluginId: string;
  /** Five states (fixed mapping to the five user-facing words; the mapping table lives in the compatibility.ts header comment) */
  state: "current" | "compatible" | "drifted" | "incompatible" | "unknown";
  /** Dangling reading; null = unavailable (not installed / catalog unreadable) — missing data ≠ a problem */
  dangling: { count: number; names: string[] } | null;
  /** The effective minimum shell version (installed = on-disk manifest; not installed = supplied by the caller); absent ⇒ null */
  minAppVersion: string | null;
  shellVersion: string;
  /** minAppVersion missing/invalid ⇒ null (nothing to compare); false ⇒ state = "incompatible" */
  minAppSatisfied: boolean | null;
  /** The plugin's last release date (YYYY-MM-DD); null if the catalog cannot provide it */
  lastUpdate: string | null;
  /** The current shell build date (YYYY-MM-DD); null for the dev placeholder */
  shellBuiltAt: string | null;
  /** Which inputs are missing (diagnostic surface; non-empty when state = "unknown") */
  unknown: string[];
}

// ── "Open with" command surface (shell command workbench.action.openWith — types reachable by both shell and plugins, hence living in the contract) ──

/**
 * "Open with" request — the sole input shape of the shell command `SHELL_COMMANDS.openWith`.
 * Give at least one of `uri` and `ext`: the context-menu/editor entry provides `uri` (the shell computes `ext`); the settings page's "open by type" entry provides only `ext`.
 */
export interface OpenWithRequest {
  /** File path (provided by the context-menu/editor entry) */
  uri?: string;
  /** Display name (used for the panel title) */
  name?: string;
  /** Normalized extension (no dot, lowercase — computed uniformly by the shell's normalizeExt; callers need not pre-process) */
  ext?: string;
  /**
   * @deprecated The panel is **always centered** as of 2026-10-05 (case 03 §3.0′, the user's revised verdict: visual focus / shape uniformity /
   * no fighting with surrounding elements / no cluttered look) — the anchored state is abolished; the shell no longer normalizes this field, ⛔ no consumers remain.
   * Kept only for compatibility with the already-released contract surface (⛔ must not be deleted, see `check-api-surface-additive`); new callers ⛔ must not pass it.
   */
  anchor?: { x: number; y: number };
}

/**
 * Handler entry (the data shape of one panel row) — **assembled by the shell; ⛔ plugins must not construct it themselves**.
 * `title` = the **handler name** (the plugin's display name, taken as `manifest.name ?? pluginId` from a `pluginManager.list()` row);
 * `typeLabel` = the **type name** (the `displayName` in the declaration, e.g. "Rust"). ⛔ The two must not be swapped:
 * the semantics of `contributes.fileAssociations[].displayName` is the **file type's display name**, not the plugin/handler name.
 */
export interface OpenWithHandler {
  pluginId: string;
  /** Handler name (the plugin's display name) */
  title: string;
  /** Type name (declared displayName — to name the plugin use the manifest's top-level name) */
  typeLabel?: string;
  /** Icon manifest subset — produced by the shell with the shared helper `pickIdentityArt()` (same source as the settings page/tab bar) */
  manifest?: { icon?: string; iconSource?: "codicon" | "svg" | "url" | "lucide" | "shared" };
  /** Whether this handler is the current default */
  isDefault: boolean;
  /** Whether this handler was chosen by automatic adjudication (when no explicit override exists) */
  isAuto: boolean;
}
