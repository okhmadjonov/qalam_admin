import { Outlet } from "react-router";

import { Logo } from "@/components/Logo";
import { APP_NAME } from "@/utils/constants";

import styles from "./AuthLayout.module.scss";

const YEAR = new Date().getFullYear();

export function AuthLayout() {
  return (
    <div className={styles.page}>
      <div className={styles.logo}>
        <Logo />
      </div>
      <main className={styles.main}>
        <Outlet />
      </main>
      <p className={styles.footer}>
        © {YEAR} {APP_NAME}. Boshqaruv paneli
      </p>
    </div>
  );
}
