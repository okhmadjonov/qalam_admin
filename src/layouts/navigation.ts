import { BookOpen, FolderTree, LayoutGrid, type LucideIcon, Inbox, UserPen, Users } from "lucide-react";

import type { Role } from "@/types/api";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  roles?: Role[];
  /** Badge ko'rsatish uchun kalit */
  badge?: "pendingRequests";
  end?: boolean;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const NAVIGATION: NavGroup[] = [
  {
    title: "Umumiy",
    items: [{ to: "/", label: "Bosh sahifa", icon: LayoutGrid, end: true }],
  },
  {
    title: "Katalog",
    items: [
      { to: "/publications", label: "Nashrlar", icon: BookOpen },
      { to: "/authors", label: "Mualliflar", icon: UserPen },
      { to: "/categories", label: "Kategoriyalar", icon: FolderTree },
    ],
  },
  {
    title: "So'rovlar",
    items: [
      {
        to: "/download-requests",
        label: "Yuklab olish so'rovlari",
        icon: Inbox,
        roles: ["superadmin"],
        badge: "pendingRequests",
      },
    ],
  },
  {
    title: "Tizim",
    items: [{ to: "/users", label: "Foydalanuvchilar", icon: Users, roles: ["superadmin"] }],
  },
];
