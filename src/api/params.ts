import type { QueryParams } from "@/types/api";

/** Bo'sh qiymatlarni (undefined, null, "") so'rov parametrlaridan olib tashlaydi */
export function cleanParams(params: QueryParams = {}): QueryParams {
  const result: QueryParams = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    result[key] = value;
  }
  return result;
}

/** Obyektni FormData'ga aylantiradi. Massivlar takroriy kalit bilan, File'lar fayl sifatida qo'shiladi */
export function toFormData(values: Record<string, unknown>): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined) continue;
    if (value instanceof File) {
      formData.append(key, value);
    } else if (Array.isArray(value)) {
      value.forEach((item) => formData.append(key, String(item)));
    } else if (value === null) {
      formData.append(key, "");
    } else {
      formData.append(key, String(value));
    }
  }
  return formData;
}
