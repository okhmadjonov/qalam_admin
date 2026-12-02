import clsx from "clsx";
import { ChevronLeft, ExternalLink } from "lucide-react";
import { NavLink } from "react-router";

import { Logo } from "@/components/Logo";
import { useAuth } from "@/features/auth/useAuth";
import { usePendingRequestsCount } from "@/features/downloadRequests/hooks";
import { SITE_URL } from "@/utils/constants";
import { getSafeUrl } from "@/utils/url";

import { NAVIGATION } from "./navigation";
import styles from "./Sidebar.module.scss";

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapsed: () => void;
  onNavigate: () => void;
}

export function Sidebar({ collapsed, mobileOpen, onToggleCollapsed, onNavigate }: SidebarProps) {
  const { user, isSuperadmin } = useAuth();
  const { data: pendingCount = 0 } = usePendingRequestsCount(isSuperadmin);
  const siteUrl = getSafeUrl(SITE_URL);

  const groups = NAVIGATION.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.roles || (user && item.roles.includes(user.role))),
  })).filter((group) => group.items.length > 0);

  return (
    <aside className={clsx(styles.sidebar, collapsed && styles.collapsed, mobileOpen && styles.mobileOpen)}>
      <div className={styles.brand}>
        <NavLink to="/" onClick={onNavigate} aria-label="Bosh sahifa">
          <Logo inverted collapsed={collapsed} />
        </NavLink>
      </div>

      <nav className={styles.nav} aria-label="Asosiy menyu">
        {groups.map((group) => (
          <div key={group.title} className={styles.group}>
            <p className={styles.groupTitle}>{collapsed ? "•" : group.title}</p>
            <ul>
              {group.items.map((item) => {
                const Icon = item.icon;
                const badge = item.badge === "pendingRequests" ? pendingCount : 0;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={onNavigate}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) => clsx(styles.link, isActive && styles.active)}
                    >
                      <Icon className={styles.icon} />
                      <span className={styles.label}>{item.label}</span>
                      {badge > 0 && (
                        <span className={styles.badge} aria-label={`${badge} ta yangi`}>
                          {badge > 99 ? "99+" : badge}
                        </span>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className={styles.footer}>
        {siteUrl && (
          <a className={styles.link} href={siteUrl} target="_blank" rel="noopener noreferrer" title={collapsed ? "Saytni ochish" : undefined}>
            <ExternalLink className={styles.icon} />
            <span className={styles.label}>Saytni ochish</span>
          </a>
        )}
        <button
          type="button"
          className={clsx(styles.link, styles.collapseButton)}
          onClick={onToggleCollapsed}
          title={collapsed ? "Menyuni ochish" : undefined}
        >
          <ChevronLeft className={clsx(styles.icon, styles.chevron)} />
          <span className={styles.label}>Menyuni yig'ish</span>
        </button>
      </div>
    </aside>
  );
}
