import { Button, type GetRef, Input, Modal } from "antd";
import type { ChangeEvent, FC } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  getClipboardItemFullText,
  pasteClipboardItem,
  updateClipboardItemText,
} from "@/commands";
import type { ClipboardItem } from "@/types/clipboard";
import { getMessageApi } from "@/utils/feedback";

interface EditTransformModalProps {
  item: ClipboardItem | null;
  onClose: () => void;
  onSaved: () => void;
}

type TextAreaRef = GetRef<typeof Input.TextArea>;

function stripVietnamese(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}

function toTitleCase(input: string): string {
  return input.replace(/\S+/g, (word) => {
    const first = word.charAt(0).toLocaleUpperCase();
    return first + word.slice(1).toLocaleLowerCase();
  });
}

function toUrlSlug(input: string): string {
  return stripVietnamese(input)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function utf8ToBase64(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

function base64ToUtf8(input: string): string {
  const binary = atob(input.trim());
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

const EditTransformModal: FC<EditTransformModalProps> = (props) => {
  const { item, onClose, onSaved } = props;
  const { t } = useTranslation(["clipboard", "common"]);
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const textAreaRef = useRef<TextAreaRef>(null);

  useEffect(() => {
    if (!item) return;

    let cancelled = false;
    setLoading(true);
    setValue(item.summary ?? "");

    getClipboardItemFullText(item.id)
      .then((text) => {
        if (!cancelled) setValue(text);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [item]);

  const stats = useMemo(() => {
    const chars = value.length;
    const trimmed = value.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const lines = value ? value.split(/\r?\n/).length : 0;
    return { chars, lines, words };
  }, [value]);

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setValue(event.target.value);
  };

  const applyTransform = (fn: (current: string) => string) => {
    try {
      setValue((prev) => fn(prev));
    } catch {
      getMessageApi().warning(t("clipboard:edit.transformFailed"));
    }
  };

  const handleSave = async (pasteAfter: boolean) => {
    if (!item || !value.trim()) return;

    setSaving(true);
    try {
      await updateClipboardItemText(item.id, value);
      onSaved();
      onClose();
      if (pasteAfter) {
        await pasteClipboardItem(item.id, true);
      } else {
        getMessageApi().success(t("clipboard:edit.saved"));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAfterOpenChange = (open: boolean) => {
    if (!open) return;
    requestAnimationFrame(() => {
      textAreaRef.current?.focus({ cursor: "end" });
    });
  };

  const transforms: Array<{ key: string; label: string; run: (s: string) => string }> = [
    { key: "vi", label: t("clipboard:edit.tfStripVi"), run: stripVietnamese },
    { key: "upper", label: t("clipboard:edit.tfUpper"), run: (s) => s.toLocaleUpperCase() },
    { key: "lower", label: t("clipboard:edit.tfLower"), run: (s) => s.toLocaleLowerCase() },
    { key: "title", label: t("clipboard:edit.tfTitle"), run: toTitleCase },
    {
      key: "trim",
      label: t("clipboard:edit.tfTrim"),
      run: (s) =>
        s
          .split(/\r?\n/)
          .map((l) => l.trim().replace(/[ \t]{2,}/g, " "))
          .filter((l, idx, arr) => l.length > 0 || (idx > 0 && arr[idx - 1].length > 0))
          .join("\n")
          .trim(),
    },
    { key: "slug", label: "Slug", run: toUrlSlug },
    {
      key: "jsonPretty",
      label: t("clipboard:edit.tfJsonPretty"),
      run: (s) => JSON.stringify(JSON.parse(s), null, 2),
    },
    {
      key: "jsonMin",
      label: t("clipboard:edit.tfJsonMin"),
      run: (s) => JSON.stringify(JSON.parse(s)),
    },
    { key: "b64Enc", label: "Base64 +", run: utf8ToBase64 },
    { key: "b64Dec", label: "Base64 -", run: base64ToUtf8 },
    { key: "urlEnc", label: "URL +", run: encodeURIComponent },
    { key: "urlDec", label: "URL -", run: decodeURIComponent },
  ];

  return (
    <Modal
      afterOpenChange={handleAfterOpenChange}
      destroyOnHidden
      footer={
        <div className="flex items-center justify-between gap-2">
          <span className="text-ant-tertiary text-xs">
            {t("clipboard:edit.stats", stats)}
          </span>
          <div className="flex items-center gap-2">
            <Button onClick={onClose} size="small">
              {t("common:actions.cancel")}
            </Button>
            <Button
              disabled={loading || !value.trim()}
              loading={saving}
              onClick={() => handleSave(false)}
              size="small"
            >
              {t("common:actions.save")}
            </Button>
            <Button
              disabled={loading || !value.trim()}
              loading={saving}
              onClick={() => handleSave(true)}
              size="small"
              type="primary"
            >
              {t("clipboard:edit.saveAndPaste")}
            </Button>
          </div>
        </div>
      }
      onCancel={onClose}
      open={!!item}
      title={t("clipboard:edit.title")}
      width={356}
    >
      <div className="mb-2 flex flex-wrap gap-1">
        {transforms.map((tf) => (
          <button
            className="slpaste-transform-chip"
            key={tf.key}
            onClick={() => applyTransform(tf.run)}
            type="button"
          >
            {tf.label}
          </button>
        ))}
      </div>

      <Input.TextArea
        autoSize={{ maxRows: 10, minRows: 5 }}
        disabled={loading}
        onChange={handleChange}
        placeholder={t("clipboard:edit.placeholder")}
        ref={textAreaRef}
        value={value}
      />
    </Modal>
  );
};

export default EditTransformModal;
