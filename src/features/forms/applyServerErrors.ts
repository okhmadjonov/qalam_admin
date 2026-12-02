import type { FieldValues, Path, UseFormSetError } from "react-hook-form";

import { parseApiError } from "@/api/errors";

/**
 * Backend qaytargan maydon xatolarini ({"title": ["..."]}) formadagi tegishli
 * input ostiga chiqaradi. Formada bo'lmagan maydon xatolari umumiy xabar sifatida qaytadi.
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
): string | null {
  const { message, fieldErrors } = parseApiError(error);
  let applied = 0;

  for (const [key, text] of Object.entries(fieldErrors)) {
    if ((fields as readonly string[]).includes(key)) {
      setError(key as Path<T>, { type: "server", message: text });
      applied += 1;
    }
  }

  const unhandled = Object.keys(fieldErrors).some((key) => !(fields as readonly string[]).includes(key));
  if (applied > 0 && !unhandled) return null;
  return message;
}
