// Faqat maxfiy BO'LMAGAN UI sozlamalari uchun (tema, menyu holati).
// Token va shaxsiy ma'lumotlar bu yerda hech qachon saqlanmaydi.

export function readBoolean(key: string, fallback: boolean): boolean {
  try {
    const value = localStorage.getItem(key);
    if (value === "true") return true;
    if (value === "false") return false;
    return fallback;
  } catch {
    return fallback;
  }
}

export function writeBoolean(key: string, value: boolean): void {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // e'tiborsiz qoldiramiz
  }
}
