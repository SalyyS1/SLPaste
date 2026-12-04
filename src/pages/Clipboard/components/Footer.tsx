import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useSnapshot } from "valtio";
import CustomIconButton from "@/components/CustomIconButton";
import KeyHint from "@/components/KeyHint";
import Popover from "@/components/Popover";
import { clipboardStatsState } from "@/stores/clipboardStats";
import { settingsState } from "@/stores/settings";
import ShortcutList from "./ShortcutList";

const Footer = () => {
  const { t } = useTranslation("clipboard");
  const { total } = useSnapshot(clipboardStatsState);
  const { clipboard } = useSnapshot(settingsState);
  const [popoverOpen, setPopoverOpen] = useState(false);

  const handleShortcutKeyPress = () => {
    setPopoverOpen((prev) => !prev);
  };

  const isSingleClickPaste = clipboard.content.autoPaste === "singleClickPaste";

  return (
    <div className="slpaste-footer flex items-center justify-between gap-2 px-3 py-1">
      <div className="flex min-w-0 items-center gap-2 overflow-hidden text-ant-tertiary text-xs">
        <span className="shrink-0 font-medium">
          {t("footer.total", { count: total ?? 0 })}
        </span>
        <span className="truncate opacity-80">
          {t(isSingleClickPaste ? "footer.instantHint" : "footer.editHint")}
        </span>
      </div>

      <Popover
        content={<ShortcutList />}
        onOpenChange={setPopoverOpen}
        open={popoverOpen}
        title={t("footer.shortcuts")}
        tooltip={t("footer.shortcuts")}
        trigger="click"
      >
        <CustomIconButton
          icon={
            <KeyHint
              hintKey="K"
              iconName="i-lucide:keyboard"
              onKeyPress={handleShortcutKeyPress}
            />
          }
          size="small"
          type="text"
        />
      </Popover>
    </div>
  );
};

export default Footer;
