export const locales = ["id", "en", "ar", "zh", "ja", "ko", "de", "fr", "nl", "es"] as const;
export type Locale = (typeof locales)[number];
export const localeSet = new Set<string>(locales);
export const languageOptions: Array<{code: Locale; nativeName: string; englishName: string; dir: "ltr" | "rtl"}> = [
  { code: "id", nativeName: "Bahasa Indonesia", englishName: "Indonesian", dir: "ltr" },
  { code: "en", nativeName: "English", englishName: "English", dir: "ltr" },
  { code: "ar", nativeName: "العربية", englishName: "Arabic", dir: "rtl" },
  { code: "zh", nativeName: "中文", englishName: "Chinese", dir: "ltr" },
  { code: "ja", nativeName: "日本語", englishName: "Japanese", dir: "ltr" },
  { code: "ko", nativeName: "한국어", englishName: "Korean", dir: "ltr" },
  { code: "de", nativeName: "Deutsch", englishName: "German", dir: "ltr" },
  { code: "fr", nativeName: "Français", englishName: "French", dir: "ltr" },
  { code: "nl", nativeName: "Nederlands", englishName: "Dutch", dir: "ltr" },
  { code: "es", nativeName: "Español", englishName: "Spanish", dir: "ltr" },
];
export const isLocale = (value: string): value is Locale => localeSet.has(value);
export const getLocaleDirection = (locale: string) => languageOptions.find((x) => x.code === locale)?.dir ?? "ltr";
