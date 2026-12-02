import clsx from "clsx";
import { CircleCheck, CircleX, Info, X } from "lucide-react";
import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { ToastContext, type ToastApi, type ToastTone } from "./toastContext";
import styles from "./Toast.module.scss";

interface ToastItem {
  id: number;
  tone: ToastTone;
  message: string;
}

const DURATION_MS = 4500;
const MAX_TOASTS = 4;

const ICONS = {
  success: CircleCheck,
  error: CircleX,
  info: Info,
} as const;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    setToasts((items) => items.filter((item) => item.id !== id));
  }, []);

  const show = useCallback(
    (tone: ToastTone, message: string) => {
      const id = nextId.current++;
      setToasts((items) => {
        // bir xil xabar ketma-ket chiqmasin
        if (items.some((item) => item.message === message && item.tone === tone)) return items;
        return [...items, { id, tone, message }].slice(-MAX_TOASTS);
      });
      window.setTimeout(() => dismiss(id), DURATION_MS);
    },
    [dismiss],
  );

  const api = useMemo<ToastApi>(
    () => ({
      success: (message) => show("success", message),
      error: (message) => show("error", message),
      info: (message) => show("info", message),
    }),
    [show],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {createPortal(
        <div className={styles.viewport} aria-live="polite" aria-atomic="false">
          {toasts.map((toast) => {
            const Icon = ICONS[toast.tone];
            return (
              <div key={toast.id} className={clsx(styles.toast, styles[toast.tone])} role={toast.tone === "error" ? "alert" : "status"}>
                <Icon className={styles.icon} size={18} />
                <p className={styles.message}>{toast.message}</p>
                <button type="button" className={styles.close} onClick={() => dismiss(toast.id)} aria-label="Yopish">
                  <X size={16} />
                </button>
              </div>
            );
          })}
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  );
}
