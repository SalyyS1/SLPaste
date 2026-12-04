import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  getClipboardWatcherPaused,
  setClipboardWatcherPaused,
} from "@/commands";
import { TAURI_EVENT } from "@/constants/events";
import { useClipboardWindowEditableFocus } from "@/hooks/useClipboardWindowEditableFocus";
import { useTauriListen } from "@/hooks/useTauriListen";
import Footer from "./components/Footer";
import Group from "./components/Group";
import Header from "./components/Header";
import List from "./components/List";

const Clipboard = () => {
  useClipboardWindowEditableFocus();
  const { t } = useTranslation("clipboard");
  const [watcherPaused, setWatcherPaused] = useState(false);

  useEffect(() => {
    getClipboardWatcherPaused()
      .then((paused) => setWatcherPaused(paused))
      .catch(() => {});
  }, []);

  useTauriListen<boolean>(TAURI_EVENT.CLIPBOARD_WATCHER_PAUSED, (event) => {
    setWatcherPaused(Boolean(event.payload));
  });

  const handleResume = async () => {
    const result = await setClipboardWatcherPaused(false);
    setWatcherPaused(result);
  };

  return (
    <div
      className="slpaste-shell flex size-screen flex-col overflow-hidden bg-ant-container"
      data-tauri-drag-region
    >
      <Header />

      {watcherPaused ? (
        <button
          className="slpaste-pause-banner mx-3 mb-1.5 flex items-center justify-between rounded-2 px-2.5 py-1 text-left text-xs"
          onClick={handleResume}
          type="button"
        >
          <span className="flex items-center gap-1.5">
            <i className="i-lucide:shield-off text-sm" />
            <span>{t("header.pausedBanner")}</span>
          </span>
          <span className="font-semibold underline">{t("header.resumeNow")}</span>
        </button>
      ) : null}

      <Group />

      <List />

      <Footer />
    </div>
  );
};

export default Clipboard;
