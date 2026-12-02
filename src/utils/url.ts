/**
 * Login'dan keyin qaytish manzili faqat ilova ICHIDAGI yo'l bo'lishi kerak.
 * Aks holda hujumchi "?from=https://yomon-sayt.uz" orqali foydalanuvchini
 * boshqa saytga yo'naltirishi mumkin (open redirect).
 */
export function getSafeRedirect(value: unknown, fallback = "/"): string {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  if (value.startsWith("/login")) return fallback;
  return value;
}

/** Faqat http(s) manzillarni qabul qiladi (javascript: kabi xavfli manzillarni to'sadi) */
export function getSafeUrl(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value, window.location.origin);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : undefined;
  } catch {
    return undefined;
  }
}
