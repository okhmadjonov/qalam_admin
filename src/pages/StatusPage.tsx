import type { ReactNode } from "react";

import styles from "./StatusPage.module.scss";

interface StatusPageProps {
  code: string;
  title: string;
  description: string;
  action?: ReactNode;
  fullscreen?: boolean;
}

/** 404, 403 va xato sahifalari uchun umumiy ko'rinish */
export function StatusPage({ code, title, description, action, fullscreen }: StatusPageProps) {
  return (
    <div className={fullscreen ? `${styles.page} ${styles.fullscreen}` : styles.page}>
      <p className={styles.code}>{code}</p>
      <h1>{title}</h1>
      <p className={styles.description}>{description}</p>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
