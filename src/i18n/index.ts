import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import clipboardEnUS from "@/locales/en-US/clipboard.json";
import commandsEnUS from "@/locales/en-US/commands.json";
import commonEnUS from "@/locales/en-US/common.json";
import onboardingEnUS from "@/locales/en-US/onboarding.json";
import preferencesEnUS from "@/locales/en-US/preferences.json";
import previewEnUS from "@/locales/en-US/preview.json";
import updateEnUS from "@/locales/en-US/update.json";
import clipboardViVN from "@/locales/vi-VN/clipboard.json";
import commandsViVN from "@/locales/vi-VN/commands.json";
import commonViVN from "@/locales/vi-VN/common.json";
import onboardingViVN from "@/locales/vi-VN/onboarding.json";
import preferencesViVN from "@/locales/vi-VN/preferences.json";
import previewViVN from "@/locales/vi-VN/preview.json";
import updateViVN from "@/locales/vi-VN/update.json";
import clipboardZhCN from "@/locales/zh-CN/clipboard.json";
import commandsZhCN from "@/locales/zh-CN/commands.json";
import commonZhCN from "@/locales/zh-CN/common.json";
import onboardingZhCN from "@/locales/zh-CN/onboarding.json";
import preferencesZhCN from "@/locales/zh-CN/preferences.json";
import previewZhCN from "@/locales/zh-CN/preview.json";
import updateZhCN from "@/locales/zh-CN/update.json";
import type { Language } from "@/types/settings";

export const DEFAULT_LANGUAGE: Language = "vi-VN";
export const I18N_NAMESPACES = [
  "common",
  "commands",
  "clipboard",
  "onboarding",
  "preferences",
  "preview",
  "update",
] as const;

void i18n.use(initReactI18next).init({
  defaultNS: "common",
  fallbackLng: "en-US",
  interpolation: {
    escapeValue: false,
  },
  lng: DEFAULT_LANGUAGE,
  ns: I18N_NAMESPACES,
  resources: {
    "vi-VN": {
      clipboard: clipboardViVN,
      commands: commandsViVN,
      common: commonViVN,
      onboarding: onboardingViVN,
      preferences: preferencesViVN,
      preview: previewViVN,
      update: updateViVN,
    },
    "en-US": {
      clipboard: clipboardEnUS,
      commands: commandsEnUS,
      common: commonEnUS,
      onboarding: onboardingEnUS,
      preferences: preferencesEnUS,
      preview: previewEnUS,
      update: updateEnUS,
    },
    "zh-CN": {
      clipboard: clipboardZhCN,
      commands: commandsZhCN,
      common: commonZhCN,
      onboarding: onboardingZhCN,
      preferences: preferencesZhCN,
      preview: previewZhCN,
      update: updateZhCN,
    },
  },
});

export default i18n;
