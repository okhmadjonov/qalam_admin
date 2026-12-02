import clsx from "clsx";

import styles from "./Spinner.module.scss";

interface SpinnerProps {
  size?: number;
  className?: string;
  label?: string;
}

export function Spinner({ size = 18, className, label = "Yuklanmoqda" }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      className={clsx(styles.spinner, className)}
      style={{ width: size, height: size }}
    />
  );
}

interface PageLoaderProps {
  fullscreen?: boolean;
  label?: string;
}

export function PageLoader({ fullscreen = false, label }: PageLoaderProps) {
  return (
    <div className={clsx(styles.pageLoader, fullscreen && styles.fullscreen)}>
      <Spinner size={28} />
      {label && <p>{label}</p>}
    </div>
  );
}
