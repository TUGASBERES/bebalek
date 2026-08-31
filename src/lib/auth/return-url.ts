export function safeReturnUrl(value: unknown, locale: string, fallback = `/${locale}/account/profile`): string {
  if (typeof value !== "string" || value.length === 0 || value.length > 2048) return fallback;
  if (value.includes("\\") || value.startsWith("//")) return fallback;
  const allowedPrefix = `/${locale}/`;
  if (value !== `/${locale}` && !value.startsWith(allowedPrefix)) return fallback;
  return value;
}
