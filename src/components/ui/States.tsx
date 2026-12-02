import clsx from "clsx";
import { Inbox, RefreshCw, TriangleExclamationPoint } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "./Button";
import styles from "./States.module.scss";

interface EmptyStateProps {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  compact?: boolean;
}

export function EmptyState({ title, description, icon, action, compact }: EmptyStateProps) {
  return (
    <div className={clsx(styles.state, compact && styles.compact)}>
      <span className={styles.icon}>{icon ?? <Inbox />}</span>
      <p className={styles.title}>{title}</p>
      {description && <p className={styles.description}>{description}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
  compact?: boolean;
}

export function ErrorState({ message, onRetry, compact }: ErrorStateProps) {
  return (
    <div className={clsx(styles.state, compact && styles.compact)} role="alert">
      <span className={clsx(styles.icon, styles.danger)}>
        <TriangleExclamationPoint />
      </span>
      <p className={styles.title}>Ma'lumotni yuklab bo'lmadi</p>
      <p className={styles.description}>{message}</p>
      {onRetry && (
        <div className={styles.action}>
          <Button variant="secondary" size="sm" icon={<RefreshCw />} onClick={onRetry}>
            Qayta urinish
          </Button>
        </div>
      )}
    </div>
  );
}

export function Skeleton({ width = "100%", height = 14, className }: { width?: number | string; height?: number; className?: string }) {
  return <span className={clsx(styles.skeleton, className)} style={{ width, height }} aria-hidden="true" />;
}
