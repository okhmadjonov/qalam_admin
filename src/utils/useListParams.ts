import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";

/**
 * Ro'yxat filtrlarini URL'da saqlaydi: /publications?type=book&search=alisher&page=2
 * Afzalligi: sahifani yangilasa ham, linkni boshqaga yuborsa ham filtrlar saqlanib qoladi.
 */
export function useListParams<K extends string>(keys: readonly K[]) {
  const [searchParams, setSearchParams] = useSearchParams();

  const values = useMemo(() => {
    const result = {} as Record<K, string>;
    for (const key of keys) result[key] = searchParams.get(key) ?? "";
    return result;
  }, [searchParams, keys]);

  const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1);

  const setParam = useCallback(
    (key: K | "page", value: string) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (value) next.set(key, value);
          else next.delete(key);
          // filtr o'zgarsa birinchi sahifaga qaytamiz
          if (key !== "page") next.delete("page");
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const setPage = useCallback((value: number) => setParam("page", value > 1 ? String(value) : ""), [setParam]);

  const reset = useCallback(() => setSearchParams(new URLSearchParams(), { replace: true }), [setSearchParams]);

  const hasFilters = keys.some((key) => Boolean(values[key]));

  return { values, page, setParam, setPage, reset, hasFilters };
}
