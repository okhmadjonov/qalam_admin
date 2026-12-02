import { useCallback, useEffect, useRef } from "react";
import { useBlocker } from "react-router";

import { ConfirmDialog } from "@/components/ui";

/**
 * Formada saqlanmagan o'zgarish bo'lsa, sahifadan chiqib ketishdan oldin so'raydi.
 * Saqlangandan keyin navigatsiyadan oldin `allowNavigation()` chaqiriladi.
 */
export function useUnsavedChangesGuard(when: boolean) {
  const bypassRef = useRef(false);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      when && !bypassRef.current && currentLocation.pathname !== nextLocation.pathname,
  );

  // brauzer tabini yopish yoki sahifani yangilashda ham ogohlantiramiz
  useEffect(() => {
    if (!when) return;
    const handler = (event: BeforeUnloadEvent) => {
      if (bypassRef.current) return;
      event.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [when]);

  const allowNavigation = useCallback(() => {
    bypassRef.current = true;
  }, []);

  const dialog = (
    <ConfirmDialog
      open={blocker.state === "blocked"}
      title="Saqlanmagan o'zgarishlar"
      description="Formadagi o'zgarishlar saqlanmagan. Sahifadan chiqsangiz, ular yo'qoladi."
      confirmLabel="Chiqib ketish"
      cancelLabel="Formada qolish"
      danger
      onConfirm={() => blocker.proceed?.()}
      onClose={() => blocker.reset?.()}
    />
  );

  return { dialog, allowNavigation };
}
