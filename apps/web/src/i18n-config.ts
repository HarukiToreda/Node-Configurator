import i18next from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import Backend from "i18next-http-backend";
import { initReactI18next } from "react-i18next";
import { englishResources, translationLoadPath } from "./i18n-resources.ts";

export type Lang = {
  code: Intl.Locale["language"];
  name: string;
  flag: string;
  region?: Intl.Locale["region"];
};

export type LangCode = Lang["code"];

export const supportedLanguages: Lang[] = [
  { code: "fi", name: "Suomi", flag: "🇫🇮" },
  { code: "de", name: "Deutsch", flag: "🇩🇪" },
  { code: "en", name: "English", flag: "🇺🇸" },
  { code: "fr", name: "Français", flag: "🇫🇷" },
  { code: "ru", name: "Русский", flag: "🇷🇺" },
  { code: "sv", name: "Svenska", flag: "🇸🇪" },
];

export const FALLBACK_LANGUAGE_CODE: LangCode = "en";

i18next
  .use(Backend)
  .use(initReactI18next)
  .use(LanguageDetector)
  .init({
    backend: {
      loadPath: translationLoadPath(
        import.meta.env.BASE_URL,
        import.meta.env.VITE_COMMIT_HASH ?? "dev",
      ),
    },
    resources: { en: englishResources },
    partialBundledLanguages: true,
    defaultNS: "common",
    returnEmptyString: false,
    react: {
      useSuspense: true,
    },
    // React escapes rendered text already; escaping here too would show
    // node names like "Bob's" as "Bob&#39;s".
    interpolation: {
      escapeValue: false,
    },
    nonExplicitSupportedLngs: true,
    detection: {
      order: ["localStorage", "navigator"],
      caches: ["localStorage"],
    },
    fallbackLng: {
      default: [FALLBACK_LANGUAGE_CODE],
      fi: ["fi-FI", FALLBACK_LANGUAGE_CODE],
      fr: ["fr-FR", FALLBACK_LANGUAGE_CODE],
      ru: ["ru-RU", FALLBACK_LANGUAGE_CODE],
      sv: ["sv-SE", FALLBACK_LANGUAGE_CODE],
      de: ["de-DE", FALLBACK_LANGUAGE_CODE],
    },
    fallbackNS: ["common", "ui", "dialog"],
    debug: import.meta.env.MODE === "development",
    ns: [
      "channels",
      "connections",
      "commandPalette",
      "common",
      "config",
      "moduleConfig",
      "dialog",
      "messages",
      "nodes",
      "onboarding",
      "ui",
      "map",
    ],
  });
