/**
 * Access token FAQAT JavaScript xotirasida (o'zgaruvchida) saqlanadi.
 * localStorage/sessionStorage ishlatilmaydi: XSS bo'lsa ham u yerdan o'g'irlab bo'lmaydi.
 * Sahifa yangilansa token yo'qoladi va httpOnly cookie'dagi refresh token orqali qayta olinadi.
 */
let accessToken: string | null = null;

export const tokenStore = {
  get(): string | null {
    return accessToken;
  },
  set(token: string): void {
    accessToken = token;
  },
  clear(): void {
    accessToken = null;
  },
};
