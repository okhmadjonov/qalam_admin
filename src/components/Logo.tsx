import clsx from "clsx";
import { PenLine } from "lucide-react";

import { APP_NAME } from "@/utils/constants";

import styles from "./Logo.module.scss";

interface LogoProps {
  collapsed?: boolean;
  inverted?: boolean;
}

export function Logo({ collapsed = false, inverted = false }: LogoProps) {
  return (
    <span className={clsx(styles.logo, inverted && styles.inverted)}>
      <span className={styles.mark} aria-hidden="true">
        <PenLine size={18} strokeWidth={2.4} />
      </span>
      {!collapsed && (
        <span className={styles.text}>
          {APP_NAME.toLowerCase()}
          <span className={styles.suffix}>.admin</span>
        </span>
      )}
    </span>
  );
}
