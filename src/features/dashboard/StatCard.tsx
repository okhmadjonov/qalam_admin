import type { ReactNode } from "react";
import { Link } from "react-router";

import { Skeleton } from "@/components/ui";
import { formatNumber } from "@/utils/format";

import styles from "./Dashboard.module.scss";

interface StatCardProps {
  label: string;
  value: number | undefined;
  hint: ReactNode;
  icon: ReactNode;
  to: string;
}

export function StatCard({ label, value, hint, icon, to }: StatCardProps) {
  return (
    <Link to={to} className={styles.statCard}>
      <div className={styles.statText}>
        <p className={styles.statLabel}>{label}</p>
        {value === undefined ? (
          <Skeleton width={48} height={30} />
        ) : (
          <p className={styles.statValue}>{formatNumber(value)}</p>
        )}
        <p className={styles.statHint}>{hint}</p>
      </div>
      <span className={styles.statIcon}>{icon}</span>
    </Link>
  );
}
