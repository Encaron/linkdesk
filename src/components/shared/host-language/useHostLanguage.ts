/**
 * useHostLanguage——**语言变更版本号**（共享 hook，2026-11-30 · T3-5 / 台账 #16）。
 *
 * ── 为什么必须有这个共享件（而不是每个插件各写一遍）──
 * 「宿主已解析文本」（getCommands 的 title/category、pluginManager.list 的 manifest 显示字段、
 * resolvePluginDisplayText 的结果……）是**查询那一刻**按当时语言解析好的字符串。放进组件 state 后，
 * 语言一变它就冻住了 —— 必须重取。这个病已复发两次：
 *   ① 插件市场（2026-11-24 `8bd10d012`，「市场走 list resolved 视图」+ 语言切换重拉）——修在仓内；
 *   ② 设置插件快捷键页（2026-11-30）——同一坑再中（用户：「翻译问题讲了 800 遍」）。
 * 根因不是字典缺（静态覆盖 ≈100%），而是**没有共享机制**、每个消费方各写一遍订阅。
 * ⇒ 本 hook = 唯一实现。消费方把它挂进依赖数组即可：
 *
 * ```tsx
 * const langVersion = useHostLanguage();
 * useEffect(() => { void loadResolvedData(); }, [langVersion]);
 * ```
 *
 * ── 双通道（缺一不可，实测依据）──
 *   · `i18next.languageChanged`（默认单例）——页面级组件用它，语言一变即到；
 *   · **宿主配置 `configuration.onDidChangeConfiguration("app.language")`** ——插件若自建 i18n 实例
 *     （`createInstance`），默认单例收不到它的 `languageChanged`（2026-11-30 实测：设置页导航会切、
 *     经本 hook 的数据不切）⇒ 必须再走宿主配置通道。池侧这是既有契约面（preload 已暴露）。
 *
 * ⚠️ R6 例外登记（`scripts/check-shared-components-zero-shell-deps.mjs`）：本件读取
 *   `window.linkdesk.configuration.onDidChangeConfiguration` —— 语言订阅本质是**宿主状态**，
 *   与「共享件不得持有宿主业务知识」不同类（不涉及路径/配置键特判/业务语义）。
 *
 * ── 语义 ──
 *   · 返回单调递增版本号（首帧 0），语言变更后 +1；
 *   · 120ms 去抖合并（等壳侧 i18n 也切完，避免抢跑拿到旧语言 —— 对齐 useUserOverridesIpc 同款）；
 *   · 卸载清定时器与订阅（⛔ 不留僵尸回调）。
 */
import { useEffect, useState } from "react";
import i18nDefault from "i18next";

export function useHostLanguage(): number {
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const bump = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => setVersion((v) => v + 1), 120);
    };
    i18nDefault.on("languageChanged", bump);
    const unsub = window.linkdesk?.configuration?.onDidChangeConfiguration?.((key: string) => {
      if (key === "app.language" || key.startsWith("app.language")) bump();
    });
    return () => {
      i18nDefault.off("languageChanged", bump);
      unsub?.();
      if (timer) clearTimeout(timer);
    };
  }, []);

  return version;
}
