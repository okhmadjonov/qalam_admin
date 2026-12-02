import clsx from "clsx";
import type { ComponentProps, ReactNode } from "react";

import styles from "./Table.module.scss";

interface TableProps extends ComponentProps<"table"> {
  /** Yangi sahifa yuklanayotganda jadvalni xiralashtirish */
  dimmed?: boolean;
}

export function Table({ className, dimmed, ...rest }: TableProps) {
  return (
    <div className={clsx(styles.wrap, dimmed && styles.dimmed)}>
      <table className={clsx(styles.table, className)} {...rest} />
    </div>
  );
}

interface CellTitleProps {
  title: ReactNode;
  subtitle?: ReactNode;
  media?: ReactNode;
}

/** Shablondagi "rasm + sarlavha + kichik izoh" yacheykasi */
export function CellTitle({ title, subtitle, media }: CellTitleProps) {
  return (
    <div className={styles.cellTitle}>
      {media}
      <div className={styles.cellText}>
        <span className={styles.cellMain}>{title}</span>
        {subtitle && <span className={styles.cellSub}>{subtitle}</span>}
      </div>
    </div>
  );
}

export function TableActions({ children }: { children: ReactNode }) {
  return <div className={styles.actions}>{children}</div>;
}
