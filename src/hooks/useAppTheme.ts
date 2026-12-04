import type { Event, UnlistenFn } from "@tauri-apps/api/event";
import { getCurrentWebviewWindow } from "@tauri-apps/api/webviewWindow";
import { useMount, useUnmount } from "ahooks";
import { type ThemeConfig, theme } from "antd";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Theme as SettingsTheme } from "@/types/settings";
import { log } from "@/utils/log";

type ResolvedTheme = "light" | "dark";
type NativeTheme = ResolvedTheme | null;

const resolveTheme = (mode: SettingsTheme, systemTheme: ResolvedTheme): ResolvedTheme => {
  if (mode === "dark" || mode === "aquaDark") return "dark";
  if (mode === "light" || mode === "aqua") return "light";

  return systemTheme;
};

const resolveNativeTheme = (mode: SettingsTheme): NativeTheme => {
  if (mode === "auto") return null;
  if (mode === "dark" || mode === "aquaDark") return "dark";

  return "light";
};

const normalizeTauriTheme = (value: ResolvedTheme | null): ResolvedTheme => {
  if (value === "dark") return "dark";

  return "light";
};

const syncTauriWindowTheme = async (
  mode: SettingsTheme,
): Promise<ResolvedTheme | null> => {
  const currentWindow = getCurrentWebviewWindow();
  const nativeTheme = resolveNativeTheme(mode);

  await currentWindow.setTheme(nativeTheme);

  if (nativeTheme !== null) return null;

  return normalizeTauriTheme(await currentWindow.theme());
};

export const useAppTheme = (mode: SettingsTheme): ThemeConfig => {
  const themeUnlistenRef = useRef<UnlistenFn | null>(null);
  const themeMountedRef = useRef(false);
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>("light");
  const resolvedTheme = resolveTheme(mode, systemTheme);
  const isAqua = mode === "aqua" || mode === "aquaDark";
  const algorithm =
    resolvedTheme === "dark" ? theme.darkAlgorithm : theme.defaultAlgorithm;

  const antdTheme = useMemo<ThemeConfig>(() => {
    const isDark = resolvedTheme === "dark";
    if (isAqua) {
      return {
        algorithm,
        token: {
          borderRadius: 11,
          borderRadiusLG: 15,
          colorBgBase: isDark ? "#07131c" : "#eef9fd",
          colorBgContainer: isDark ? "#0c1d2b" : "#f7fdff",
          colorBgElevated: isDark ? "#11283a" : "#ffffff",
          colorBgLayout: isDark ? "#081722" : "#e5f6fc",
          colorBorder: isDark
            ? "rgba(56, 189, 248, 0.22)"
            : "rgba(8, 145, 178, 0.20)",
          colorBorderSecondary: isDark
            ? "rgba(56, 189, 248, 0.15)"
            : "rgba(8, 145, 178, 0.13)",
          colorInfo: isDark ? "#22d3ee" : "#0891b2",
          colorPrimary: isDark ? "#22d3ee" : "#0891b2",
          colorPrimaryBg: isDark
            ? "rgba(34, 211, 238, 0.14)"
            : "rgba(6, 182, 212, 0.11)",
          fontFamily:
            '"Be Vietnam Pro", "Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif',
          fontFamilyCode:
            '"JetBrains Mono", "Cascadia Mono", Consolas, monospace',
        },
      };
    }

    return {
      algorithm,
      token: {
        borderRadius: 10,
        borderRadiusLG: 14,
        colorBgBase: isDark ? "#0b1220" : "#f6f9fc",
        colorBgContainer: isDark ? "#111a2c" : "#ffffff",
        colorBgElevated: isDark ? "#17233a" : "#ffffff",
        colorBorderSecondary: isDark
          ? "rgba(148, 163, 184, 0.14)"
          : "rgba(15, 23, 42, 0.08)",
        colorInfo: isDark ? "#38bdf8" : "#0284c7",
        colorPrimary: isDark ? "#38bdf8" : "#0284c7",
        fontFamily:
          '"Be Vietnam Pro", "Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif',
        fontFamilyCode:
          '"JetBrains Mono", "Cascadia Mono", Consolas, monospace',
      },
    };
  }, [algorithm, isAqua, resolvedTheme]);

  const handleTauriThemeChanged = (event: Event<ResolvedTheme>) => {
    setSystemTheme(event.payload);
  };

  const initializeTauriThemeListener = async () => {
    try {
      const currentWindow = getCurrentWebviewWindow();
      const currentTheme = await currentWindow.theme();
      const unlisten = await currentWindow.onThemeChanged(
        handleTauriThemeChanged,
      );

      setSystemTheme(normalizeTauriTheme(currentTheme));

      if (!themeMountedRef.current) {
        unlisten();
        return;
      }

      themeUnlistenRef.current = unlisten;
    } catch (error) {
      log.error("tauri theme listener failed", error);
    }
  };

  const cleanupTauriThemeListener = () => {
    themeMountedRef.current = false;

    if (!themeUnlistenRef.current) return;

    themeUnlistenRef.current();
    themeUnlistenRef.current = null;
  };

  useMount(() => {
    themeMountedRef.current = true;
    void initializeTauriThemeListener();
  });

  useUnmount(cleanupTauriThemeListener);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", resolvedTheme === "dark");
    root.classList.toggle("light", resolvedTheme === "light");
    root.classList.toggle("theme-aqua", mode === "aqua");
    root.classList.toggle("theme-aqua-dark", mode === "aquaDark");
  }, [mode, resolvedTheme]);

  useEffect(() => {
    let stale = false;

    const syncNativeTheme = async () => {
      try {
        const currentTheme = await syncTauriWindowTheme(mode);

        if (stale || currentTheme === null) return;

        setSystemTheme(currentTheme);
      } catch (error) {
        log.error("tauri native theme sync failed", error);
      }
    };

    void syncNativeTheme();

    return () => {
      stale = true;
    };
  }, [mode]);

  return antdTheme;
};
