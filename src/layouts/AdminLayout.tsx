import clsx from "clsx";
import { Suspense, useCallback, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router";

import { PageLoader } from "@/components/ui";
import { readBoolean, writeBoolean } from "@/utils/storage";

import styles from "./AdminLayout.module.scss";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

const COLLAPSED_KEY = "qalam-admin-sidebar-collapsed";

export function AdminLayout() {
  const [collapsed, setCollapsed] = useState(() => readBoolean(COLLAPSED_KEY, false));
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const toggleCollapsed = useCallback(() => {
    setCollapsed((value) => {
      writeBoolean(COLLAPSED_KEY, !value);
      return !value;
    });
  }, []);

  // sahifa almashganda yuqoriga qaytamiz
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  // mobil menyu ochiq bo'lsa Escape bilan yopiladi
  useEffect(() => {
    if (!mobileOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [mobileOpen]);

  return (
    <div className={clsx(styles.layout, collapsed && styles.collapsed)}>
      <a href="#main-content" className={styles.skipLink}>
        Asosiy qismga o'tish
      </a>

      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggleCollapsed={toggleCollapsed}
        onNavigate={() => setMobileOpen(false)}
      />

      {mobileOpen && <div className={styles.backdrop} onClick={() => setMobileOpen(false)} aria-hidden="true" />}

      <div className={styles.main}>
        <Header onOpenMenu={() => setMobileOpen(true)} />
        <main id="main-content" className={styles.content} tabIndex={-1}>
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
