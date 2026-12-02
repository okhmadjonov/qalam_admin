import { Outlet } from "react-router";

import { Logo } from "@/components/Logo";
import { APP_NAME } from "@/utils/constants";

import styles from "./AuthLayout.module.scss";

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
        © {new Date().getFullYear()} {APP_NAME}. Boshqaruv paneli
      </p>
    </div>
  );
}
