import { useCallback, useState } from "react";

import { getCurrentTheme, saveTheme, type Theme } from "@/utils/theme";

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(getCurrentTheme);

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next: Theme = current === "dark" ? "light" : "dark";
      saveTheme(next);
      return next;
    });
  }, []);

  return { theme, toggleTheme };
}
