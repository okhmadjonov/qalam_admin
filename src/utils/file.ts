export function getExtension(filename: string): string {
  const index = filename.lastIndexOf(".");
  return index === -1 ? "" : filename.slice(index + 1).toLowerCase();
}

/** Fayl turi va hajmini tekshiradi. Xato bo'lsa matn, aks holda null qaytaradi */
export function validateFile(
  file: File,
  allowedExtensions: readonly string[],
  maxSizeMb: number,
): string | null {
  const ext = getExtension(file.name);
  if (!allowedExtensions.includes(ext)) {
    return `Faqat ${allowedExtensions.join(", ")} formatidagi fayllar qabul qilinadi.`;
  }
  if (file.size > maxSizeMb * 1024 * 1024) {
    return `Fayl hajmi ${maxSizeMb} MB dan oshmasligi kerak.`;
  }
  if (file.size === 0) {
    return "Fayl bo'sh.";
  }
  return null;
}

/** Content-Disposition sarlavhasidan fayl nomini oladi (UTF-8 nomlarni ham) */
export function parseContentDispositionFilename(header: string | undefined | null): string | null {
  if (!header) return null;

  const utf8Match = /filename\*\s*=\s*(?:UTF-8|utf-8)''([^;]+)/.exec(header);
  if (utf8Match?.[1]) {
    try {
      return sanitizeFilename(decodeURIComponent(utf8Match[1].trim()));
    } catch {
      // noto'g'ri kodlangan bo'lsa, oddiy nomga o'tamiz
    }
  }

  const plainMatch = /filename\s*=\s*"?([^";]+)"?/.exec(header);
  return plainMatch?.[1] ? sanitizeFilename(plainMatch[1].trim()) : null;
}

/** Fayl nomidan yo'l va xavfli belgilarni olib tashlaydi */
export function sanitizeFilename(name: string): string {
  const cleaned = Array.from(name)
    .filter((char) => char.charCodeAt(0) >= 32) // ko'rinmas boshqaruv belgilari
    .join("")
    .replace(/[/\\?%*:|"<>]/g, "_")
    .replace(/^\.+/, "")
    .trim();
  return cleaned.slice(0, 200) || "fayl";
}

/** Blob'ni foydalanuvchi kompyuteriga fayl sifatida saqlaydi */
export function saveBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = sanitizeFilename(filename);
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  // brauzer yuklab olishni boshlashiga ulgurishi uchun biroz kutamiz
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
