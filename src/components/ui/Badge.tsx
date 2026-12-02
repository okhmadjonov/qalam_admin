import clsx from "clsx";
import type { ReactNode } from "react";

import styles from "./Badge.module.scss";

export type BadgeTone = "neutral" | "success" | "warning" | "danger" | "info";

interface BadgeProps {
  tone?: BadgeTone;
  dot?: boolean;
  children: ReactNode;
  className?: string;
}

export function Badge({ tone = "neutral", dot = false, children, className }: BadgeProps) {
  return (
    <span className={clsx(styles.badge, styles[tone], className)}>
      {dot && <span className={styles.dot} aria-hidden="true" />}
      {children}
    </span>
  );
}

interface CountBadgeProps {
  count: number;
  tone?: BadgeTone;
  className?: string;
}

export function CountBadge({ count, tone = "warning", className }: CountBadgeProps) {
  return <span className={clsx(styles.count, styles[tone], className)}>{count > 99 ? "99+" : count}</span>;
}
