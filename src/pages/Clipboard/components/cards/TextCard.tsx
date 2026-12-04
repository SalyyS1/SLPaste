import type { CSSProperties, FC, MouseEvent } from "react";
import { useSnapshot } from "valtio";
import Highlight from "@/components/Highlight";
import { clipboardViewState } from "@/stores/clipboardView";
import { settingsState } from "@/stores/settings";
import type { ClipboardItem } from "@/types/clipboard";
import { cn } from "@/utils/cn";

interface TextCardProps extends ClipboardItem {
  /**
   * MOD 键按下时，URL / Email 以可点击链接样式渲染。
   */
  isLinkActive?: boolean;
  /**
   * 点击 URL / Email 文本时由列表层打开系统浏览器或邮件客户端。
   */
  onOpenLink?: () => void;
}

/**
 * 文本类卡片：渲染 summary（列表视图 content 已置空），按设置限制最大显示行数。
 * 子类型（HTML/RTF/URL/Email/Color/Path）以小 Tag 提示。
 */
const TextCard: FC<TextCardProps> = (props) => {
  const { summary, subKind, colorPreview, isLinkActive, onOpenLink } = props;
  const { keyword } = useSnapshot(clipboardViewState);
  const { clipboard } = useSnapshot(settingsState);
  const textMaxLines = clipboard.display.textMaxLines;
  const lineClampClass = textLineClampClass(textMaxLines);
  const isOpenableLink =
    isLinkActive && (subKind === "url" || subKind === "email");

  if (subKind === "color" && colorPreview) {
    const style: CSSProperties = {
      background: colorPreview,
    };

    return (
      <div className="flex items-center gap-2 text-sm">
        <span
          className="size-5 shrink-0 rounded-1.5 border border-ant-border-secondary shadow-xs"
          style={style}
        />
        <span className="rounded-1 bg-ant-fill-quaternary px-1.5 py-0.5 font-mono text-xs leading-5">
          {colorPreview}
        </span>
      </div>
    );
  }

  let urlHost: string | null = null;
  if (subKind === "url" && summary) {
    try {
      const parsed = new URL(summary.trim());
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        urlHost = parsed.hostname.replace(/^www\./, "");
      }
    } catch {
      urlHost = null;
    }
  }

  const handleLinkMouseDown = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleLinkClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();

    onOpenLink?.();
  };

  if (isOpenableLink) {
    return (
      <button
        className={cn(
          "block w-full cursor-pointer whitespace-pre-wrap border-0 bg-transparent p-0 text-left text-ant-primary underline underline-offset-2",
          lineClampClass,
        )}
        onClick={handleLinkClick}
        onMouseDown={handleLinkMouseDown}
        type="button"
      >
        <Highlight keyword={keyword} text={summary ?? ""} />
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      {urlHost && (
        <span className="inline-flex w-fit items-center gap-1 rounded-1 bg-ant-fill-quaternary px-1.5 py-0.5 font-mono text-[11px] text-ant-primary">
          <i aria-hidden="true" className="i-lucide:globe text-xs" />
          {urlHost}
        </span>
      )}
      <div className={cn("whitespace-pre-wrap", lineClampClass)}>
        <Highlight keyword={keyword} text={summary ?? ""} />
      </div>
    </div>
  );
};

export default TextCard;

/**
 * 把用户设置夹到 UnoCSS safelist 覆盖的 line-clamp 类。
 */
function textLineClampClass(lines: number): string {
  if (lines <= 1) return "line-clamp-1";
  if (lines === 2) return "line-clamp-2";
  if (lines === 3) return "line-clamp-3";
  if (lines === 4) return "line-clamp-4";

  return "line-clamp-5";
}
