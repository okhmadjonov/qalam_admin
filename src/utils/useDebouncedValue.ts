import { useEffect, useState } from "react";

/** Qiymat o'zgarishini `delay` ms kutib qaytaradi (qidiruvda har harfga so'rov ketmasligi uchun) */
export function useDebouncedValue<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
