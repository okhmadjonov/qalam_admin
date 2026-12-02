import { ChevronDown, LogOut, Menu, Moon, Plus, Sun, UserRound } from "lucide-react";
import { useNavigate } from "react-router";

import { Avatar, ButtonLink, Dropdown, IconButton } from "@/components/ui";
import { useCurrentUser, useAuth } from "@/features/auth/useAuth";
import { useTheme } from "@/features/theme/useTheme";
import { ROLE_LABELS } from "@/utils/constants";
import { getDisplayName, getInitials } from "@/utils/format";

import styles from "./Header.module.scss";

interface HeaderProps {
  onOpenMenu: () => void;
}

export function Header({ onOpenMenu }: HeaderProps) {
  const user = useCurrentUser();
  const { logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  return (
    <header className={styles.header}>
      <IconButton label="Menyuni ochish" className={styles.menuButton} onClick={onOpenMenu}>
        <Menu />
      </IconButton>

      <div className={styles.right}>
        <ButtonLink to="/publications/new" size="sm" icon={<Plus />} className={styles.newButton}>
          Yangi
        </ButtonLink>

        <IconButton label={theme === "dark" ? "Yorug' rejim" : "Qorong'i rejim"} onClick={toggleTheme}>
          {theme === "dark" ? <Sun /> : <Moon />}
        </IconButton>

        <Dropdown
          trigger={({ open, toggle, id }) => (
            <button
              type="button"
              className={styles.userButton}
              onClick={toggle}
              aria-haspopup="menu"
              aria-expanded={open}
              aria-controls={open ? id : undefined}
            >
              <Avatar initials={getInitials(user)} size={34} />
              <span className={styles.userText}>
                <span className={styles.userName}>{getDisplayName(user)}</span>
                <span className={styles.userRole}>{ROLE_LABELS[user.role]}</span>
              </span>
              <ChevronDown size={16} className={styles.chevron} />
            </button>
          )}
          header={
            <div className={styles.menuHeader}>
              <p className={styles.userName}>{getDisplayName(user)}</p>
              <p className={styles.userRole}>{user.email}</p>
            </div>
          }
          items={[
            { key: "profile", label: "Profil", icon: <UserRound />, onSelect: () => navigate("/profile") },
            { key: "logout", label: "Chiqish", icon: <LogOut />, danger: true, onSelect: () => void logout() },
          ]}
        />
      </div>
    </header>
  );
}
