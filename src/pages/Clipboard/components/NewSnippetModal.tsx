import { Checkbox, type GetRef, Input, Modal } from "antd";
import type { ChangeEvent, FC } from "react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { createClipboardTextItem } from "@/commands";
import { clipboardViewState } from "@/stores/clipboardView";
import { getMessageApi } from "@/utils/feedback";

interface NewSnippetModalProps {
  open: boolean;
  onClose: () => void;
}

type TextAreaRef = GetRef<typeof Input.TextArea>;

function nowFormatted(kind: "date" | "time" | "datetime"): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const time = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  if (kind === "date") return date;
  if (kind === "time") return time;
  return `${date} ${time}`;
}

const NewSnippetModal: FC<NewSnippetModalProps> = ({ open, onClose }) => {
  const { t } = useTranslation(["clipboard", "common"]);
  const [content, setContent] = useState("");
  const [note, setNote] = useState("");
  const [isPinned, setIsPinned] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [saving, setSaving] = useState(false);
  const textAreaRef = useRef<TextAreaRef>(null);

  useEffect(() => {
    if (!open) return;
    setContent("");
    setNote("");
    setIsPinned(true);
    setIsFavorite(false);
  }, [open]);

  const handleSave = async () => {
    if (!content.trim()) return;
    setSaving(true);
    try {
      await createClipboardTextItem({
        content,
        groupId: clipboardViewState.groupId,
        isFavorite,
        isPinned,
        note: note.trim() || null,
      });
      getMessageApi().success(t("clipboard:snippet.created"));
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleAfterOpenChange = (visible: boolean) => {
    if (!visible) return;
    requestAnimationFrame(() => {
      textAreaRef.current?.focus({ cursor: "end" });
    });
  };

  const appendToken = (kind: "date" | "time" | "datetime") => {
    const token = nowFormatted(kind);
    setContent((prev) => (prev ? `${prev} ${token}` : token));
  };

  return (
    <Modal
      afterOpenChange={handleAfterOpenChange}
      confirmLoading={saving}
      destroyOnHidden
      okButtonProps={{ disabled: !content.trim() }}
      okText={t("common:actions.save")}
      onCancel={onClose}
      onOk={handleSave}
      open={open}
      title={t("clipboard:snippet.title")}
      width={350}
    >
      <div className="mb-2 flex flex-wrap gap-1">
        <button
          className="slpaste-transform-chip"
          onClick={() => appendToken("date")}
          type="button"
        >
          + {t("clipboard:snippet.insertDate")}
        </button>
        <button
          className="slpaste-transform-chip"
          onClick={() => appendToken("time")}
          type="button"
        >
          + {t("clipboard:snippet.insertTime")}
        </button>
        <button
          className="slpaste-transform-chip"
          onClick={() => appendToken("datetime")}
          type="button"
        >
          + {t("clipboard:snippet.insertDateTime")}
        </button>
      </div>

      <Input.TextArea
        autoSize={{ maxRows: 8, minRows: 4 }}
        onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setContent(e.target.value)}
        placeholder={t("clipboard:snippet.contentPlaceholder")}
        ref={textAreaRef}
        value={content}
      />

      <Input
        className="mt-2"
        maxLength={120}
        onChange={(e: ChangeEvent<HTMLInputElement>) => setNote(e.target.value)}
        placeholder={t("clipboard:snippet.notePlaceholder")}
        size="small"
        value={note}
      />

      <div className="mt-2.5 flex items-center gap-4">
        <Checkbox
          checked={isPinned}
          onChange={(e) => setIsPinned(e.target.checked)}
        >
          <span className="text-xs">{t("clipboard:snippet.pinTop")}</span>
        </Checkbox>
        <Checkbox
          checked={isFavorite}
          onChange={(e) => setIsFavorite(e.target.checked)}
        >
          <span className="text-xs">{t("clipboard:snippet.markFavorite")}</span>
        </Checkbox>
      </div>
    </Modal>
  );
};

export default NewSnippetModal;
