import axios from "axios";

export type FieldErrors = Record<string, string>;

export interface ApiError {
  status: number | null;
  message: string;
  fieldErrors: FieldErrors;
}

const STATUS_MESSAGES: Record<number, string> = {
  400: "Yuborilgan ma'lumotlarda xatolik bor.",
  401: "Sessiya tugadi. Qaytadan tizimga kiring.",
  403: "Bu amal uchun ruxsatingiz yo'q.",
  404: "Ma'lumot topilmadi.",
  413: "Fayl hajmi juda katta.",
  429: "Juda ko'p urinish. Birozdan keyin qayta urinib ko'ring.",
  500: "Serverda xatolik yuz berdi. Keyinroq urinib ko'ring.",
  502: "Server vaqtincha ishlamayapti.",
  503: "Server vaqtincha ishlamayapti.",
};

const FALLBACK_MESSAGE = "Kutilmagan xatolik yuz berdi.";

function firstMessage(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    for (const item of value) {
      const message = firstMessage(item);
      if (message) return message;
    }
  }
  if (value && typeof value === "object") {
    for (const item of Object.values(value)) {
      const message = firstMessage(item);
      if (message) return message;
    }
  }
  return null;
}

/**
 * Har xil ko'rinishdagi xatolarni (DRF javobi, tarmoq xatosi, timeout)
 * bitta { status, message, fieldErrors } ko'rinishiga keltiradi.
 */
export function parseApiError(error: unknown): ApiError {
  if (!axios.isAxiosError(error)) {
    return { status: null, message: FALLBACK_MESSAGE, fieldErrors: {} };
  }

  if (!error.response) {
    const message =
      error.code === "ECONNABORTED"
        ? "Server javob bermadi (vaqt tugadi). Qayta urinib ko'ring."
        : "Server bilan aloqa yo'q. Internet aloqasini tekshiring.";
    return { status: null, message, fieldErrors: {} };
  }

  const { status, data } = error.response;
  const fieldErrors: FieldErrors = {};
  let message: string | null = null;

  if (data && typeof data === "object" && !(data instanceof Blob)) {
    for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
      const text = firstMessage(value);
      if (!text) continue;
      if (key === "detail" || key === "non_field_errors") {
        message ??= text;
      } else {
        fieldErrors[key] = text;
      }
    }
  }

  // 5xx xatolarda server matnini ko'rsatmaymiz (ichki ma'lumot chiqib ketmasligi uchun)
  if (status >= 500) message = null;

  return {
    status,
    message: message ?? Object.values(fieldErrors)[0] ?? STATUS_MESSAGES[status] ?? FALLBACK_MESSAGE,
    fieldErrors,
  };
}

export function getErrorMessage(error: unknown): string {
  return parseApiError(error).message;
}

/** responseType: "blob" so'rovlarda xato javobi ham Blob bo'lib keladi, uni JSON'ga aylantiramiz */
export async function normalizeBlobError(error: unknown): Promise<unknown> {
  if (axios.isAxiosError(error) && error.response?.data instanceof Blob) {
    try {
      const text = await error.response.data.text();
      error.response.data = JSON.parse(text);
    } catch {
      error.response.data = null;
    }
  }
  return error;
}
