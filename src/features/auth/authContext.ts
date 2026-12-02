import { createContext } from "react";

import type { LoginPayload, Role, User } from "@/types/api";
import { STAFF_ROLES } from "@/utils/constants";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

export interface AuthContextValue {
  status: AuthStatus;
  user: User | null;
  isSuperadmin: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

/** Admin panelga kirish huquqi yo'q user (masalan, oddiy "user" roli) */
export class AccessDeniedError extends Error {
  constructor() {
    super("Admin panelga kirish huquqingiz yo'q. Bu panel faqat super admin va operatorlar uchun.");
    this.name = "AccessDeniedError";
  }
}

export function isStaffRole(role: Role): boolean {
  return STAFF_ROLES.includes(role);
}
