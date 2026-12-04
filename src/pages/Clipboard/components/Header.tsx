import { useDebounceFn } from "ahooks";
import type { MenuProps } from "antd";
import type { ChangeEvent, FC } from "react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSnapshot } from "valtio";
import {
  clearClipboardItems,
  getClipboardWatcherPaused,
  setClipboardWatcherPaused,
  setClipboardWindowPinned,
  showWindow,
} from "@/commands";
import CustomIconButton from "@/components/CustomIconButton";
import Dropdown, {
  type AppDropdownProps,
  type DropdownMenuItems,
} from "@/components/Dropdown";
import KeyHint from "@/components/KeyHint";
import Tooltip from "@/components/Tooltip";
import { TAURI_EVENT } from "@/constants/events";
import { WINDOW_LABEL } from "@/constants/windows";
import { useTauriListen } from "@/hooks/useTauriListen";
import { clipboardViewState } from "@/stores/clipboardView";
import { settingsState, updateSettings } from "@/stores/settings";
import { formatShortcutDisplay } from "@/utils/shortcut";
import NewSnippetModal from "./NewSnippetModal";
import SearchInput from "./SearchInput";

interface WindowVisibilityPayload {
  label: string;
  visible: boolean;
}

type HeaderMoreMenuKey = "clear" | "preference";

const MORE_ACTION_TRIGGER: AppDropdownProps["trigger"] = ["click"];
const PREFERENCE_SHORTCUT = formatShortcutDisplay("CmdOrCtrl+,", " ");

/**
 * 剪贴板窗口顶部条：logo、搜索框（⌘F / Ctrl+F 聚焦）、固定窗口与更多操作入口。
 */
const Header: FC = () => {
  const { t } = useTranslation("clipboard");
  const settings = useSnapshot(settingsState);
  const [pinned, setPinned] = useState(false);
  const [watcherPaused, setWatcherPaused] = useState(false);
  const [snippetModalOpen, setSnippetModalOpen] = useState(false);
  const [searchBlurToken, setSearchBlurToken] = useState(0);

  useEffect(() => {
    getClipboardWatcherPaused()
      .then((paused) => setWatcherPaused(paused))
      .catch(() => {});
  }, []);

  useTauriListen<boolean>(TAURI_EVENT.CLIPBOARD_WATCHER_PAUSED, (event) => {
    setWatcherPaused(Boolean(event.payload));
  });
  const [searchClearToken, setSearchClearToken] = useState(0);
  const [searchFocusToken, setSearchFocusToken] = useState(0);

  /**
   * 统一处理偏好设置入口（按钮点击/快捷键）。
   */
  const handleOpenPreference = () => {
    return showWindow(WINDOW_LABEL.PREFERENCE);
  };

  /**
   * 清空剪贴板历史；确认、toast 与后端调用统一收口在命令包装内。
   */
  const handleClearClipboardItems = async () => {
    await clearClipboardItems();
  };

  /**
   * 更多操作菜单分发：危险操作走确认弹窗，偏好设置打开独立窗口。
   */
  const handleMoreMenuClick: MenuProps["onClick"] = async (info) => {
    const key = info.key as HeaderMoreMenuKey;

    if (key === "clear") {
      await handleClearClipboardItems();

      return;
    }

    await handleOpenPreference();
  };

  /**
   * 切换剪贴板窗口固定态：Rust 侧立即生效（resign_key / 外部点击钩子读取），本地态仅用于按钮渲染。
   */
  const handleToggleLanguage = async () => {
    const next = settings.appearance.language === "vi-VN" ? "en-US" : "vi-VN";
    await updateSettings({ appearance: { language: next } });
  };

  const handleToggleAquaTheme = async () => {
    const current = settings.appearance.theme;
    const next = current === "aqua" ? "aquaDark" : "aqua";
    await updateSettings({ appearance: { theme: next } });
  };

  const handleTogglePause = async () => {
    const next = !watcherPaused;
    const result = await setClipboardWatcherPaused(next);
    setWatcherPaused(result);
  };

  const handleTogglePinned = async () => {
    const next = !pinned;

    await setClipboardWindowPinned(next);
    setPinned(next);
  };

  /**
   * 防抖写入共享 store：连续打字时仅保留最后一次值，下游 List 直接消费 store 触发查询。
   * 搜索框自身不受 store 控制（非受控），避免 IME composition 期回灌导致重复字符。
   */
  const { cancel: cancelKeywordChange, run: handleKeywordChange } =
    useDebounceFn(
      (event: ChangeEvent<HTMLInputElement>) => {
        clipboardViewState.keyword = event.target.value.trim();
      },
      { wait: 200 },
    );

  /**
   * 递增 token 触发搜索框清空，同时同步查询状态回到完整列表。
   */
  const clearSearch = () => {
    cancelKeywordChange();
    clipboardViewState.keyword = "";

    setSearchClearToken((current) => {
      return current + 1;
    });
  };

  /**
   * 递增 token 让搜索框失焦，避免窗口重新打开时保留上一次 activeElement。
   */
  const blurSearch = () => {
    setSearchBlurToken((current) => {
      return current + 1;
    });
  };

  /**
   * 递增 token 触发搜索框在窗口完成显示后的下一帧聚焦。
   */
  const focusSearch = () => {
    setSearchFocusToken((current) => {
      return current + 1;
    });
  };

  /**
   * 剪贴板窗口显隐变化时执行搜索框偏好：下次显示时清空关键词，显示后按设置自动聚焦。
   */
  const handleWindowVisibility = (event: {
    payload: WindowVisibilityPayload;
  }) => {
    const { label, visible } = event.payload;
    if (label !== WINDOW_LABEL.CLIPBOARD) return;

    if (!visible) {
      blurSearch();

      if (settings.clipboard.search.clearOnHide) {
        clearSearch();
      }

      return;
    }

    if (settings.clipboard.search.clearOnHide) {
      clearSearch();
    }

    if (!settings.clipboard.search.defaultFocus) {
      blurSearch();

      return;
    }

    focusSearch();
  };

  useTauriListen<WindowVisibilityPayload>(
    TAURI_EVENT.WINDOW_VISIBILITY,
    handleWindowVisibility,
  );

  const moreMenuItems: DropdownMenuItems = [
    {
      extra: PREFERENCE_SHORTCUT,
      icon: "i-lucide:settings",
      key: "preference",
      label: t("header.openPreference"),
    },
    {
      danger: true,
      icon: "i-lucide:trash-2",
      key: "clear",
      label: t("header.clearRecords"),
    },
  ];

  return (
    <>
      <div
        className="slpaste-header flex items-center justify-between gap-1.5 p-3 pb-2"
        data-tauri-drag-region
      >
        <img alt={t("header.logoAlt")} className="size-5 shrink-0 rounded-1" src="/logo.png" />

        <div className="flex min-w-0 flex-1 items-center justify-end gap-0.5">
          <SearchInput
            allowClear
            blurToken={searchBlurToken}
            className="min-w-0 flex-1"
            clearToken={searchClearToken}
            focusToken={searchFocusToken}
            onChange={handleKeywordChange}
            placeholder={t("header.searchPlaceholder")}
            size="small"
          />

          <Tooltip title={t("header.newSnippet")}>
            <CustomIconButton
              icon={
                <KeyHint
                  hintKey="I"
                  iconName="i-lucide:plus"
                  onKeyPress={() => setSnippetModalOpen(true)}
                />
              }
              onClick={() => setSnippetModalOpen(true)}
              size="small"
              type="text"
            />
          </Tooltip>

          <Tooltip title={t(watcherPaused ? "header.resumeCapture" : "header.pauseCapture")}>
            <CustomIconButton
              icon={
                <i
                  className={
                    watcherPaused
                      ? "i-lucide:shield-off text-base text-amber-500"
                      : "i-lucide:shield-check text-base"
                  }
                />
              }
              onClick={handleTogglePause}
              size="small"
              type={watcherPaused ? "primary" : "text"}
            />
          </Tooltip>

          <Tooltip title={t("header.toggleAquaTheme")}>
            <CustomIconButton
              icon={
                <i
                  className={
                    settings.appearance.theme === "aquaDark" ||
                    settings.appearance.theme === "dark"
                      ? "i-lucide:sun text-base text-cyan-400"
                      : "i-lucide:droplets text-base text-cyan-600"
                  }
                />
              }
              onClick={handleToggleAquaTheme}
              size="small"
              type="text"
            />
          </Tooltip>

          <Tooltip title={settings.appearance.language === "vi-VN" ? "Switch to English" : "Chuyển sang Tiếng Việt"}>
            <button
              className="slpaste-lang-pill"
              onClick={handleToggleLanguage}
              type="button"
            >
              {settings.appearance.language === "vi-VN" ? "VI" : settings.appearance.language === "en-US" ? "EN" : "ZH"}
            </button>
          </Tooltip>

          <Tooltip title={t(pinned ? "header.unpin" : "header.pin")}>
            <CustomIconButton
              icon={
                <KeyHint
                  hintKey="P"
                  iconName="i-lets-icons:pin"
                  onKeyPress={handleTogglePinned}
                />
              }
              onClick={handleTogglePinned}
              size="small"
              type={pinned ? "primary" : "text"}
            />
          </Tooltip>

          <Tooltip title={t("header.openPreference")}>
            <CustomIconButton
              icon={<i className="i-lucide:settings text-base" />}
              onClick={handleOpenPreference}
              size="small"
              type="text"
            />
          </Tooltip>

          <Dropdown
            menu={{ items: moreMenuItems, onClick: handleMoreMenuClick }}
            tooltip={t("header.moreActions")}
            trigger={MORE_ACTION_TRIGGER}
          >
            <CustomIconButton
              icon={
                <KeyHint
                  hintKey=","
                  iconName="i-lets-icons:meatballs-menu"
                  onKeyPress={handleOpenPreference}
                />
              }
              size="small"
              type="text"
            />
          </Dropdown>
        </div>
      </div>

      <NewSnippetModal
        onClose={() => setSnippetModalOpen(false)}
        open={snippetModalOpen}
      />
    </>
  );
};

export default Header;
