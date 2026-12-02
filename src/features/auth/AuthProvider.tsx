import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { authApi } from "@/api/auth.api";
import { refreshAccessToken, setSessionExpiredHandler } from "@/api/client";
import { tokenStore } from "@/api/tokenStore";
import { useToast } from "@/components/ui";
import type { LoginPayload, User } from "@/types/api";

import { AccessDeniedError, AuthContext, isStaffRole, type AuthContextValue, type AuthStatus } from "./authContext";
import { broadcastSessionEvent, subscribeSessionEvents } from "./sessionChannel";

interface AuthState {
  status: AuthStatus;
  user: User | null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [state, setState] = useState<AuthState>({ status: "loading", user: null });
  const statusRef = useRef<AuthStatus>("loading");

  useEffect(() => {
    statusRef.current = state.status;
  }, [state.status]);

  /** Xotiradagi token va keshlangan barcha ma'lumotlarni tozalaydi */
  const clearSession = useCallback(() => {
    tokenStore.clear();
    queryClient.clear();
    setState({ status: "unauthenticated", user: null });
  }, [queryClient]);

  /** Sahifa ochilganda: httpOnly cookie'dagi refresh token orqali sessiyani tiklash */
  const restoreSession = useCallback(async () => {
    try {
      await refreshAccessToken();
      const me = await authApi.me();
      if (!isStaffRole(me.role)) {
        await authApi.logout().catch(() => undefined);
        clearSession();
        return;
      }
      setState({ status: "authenticated", user: me });
    } catch {
      clearSession();
    }
  }, [clearSession]);

  // Tashqi tizim (server) bilan sinxronlash: holat tarmoq javobidan keyin o'rnatiladi
  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    void restoreSession();
  }, [restoreSession]);

  // API refresh qila olmasa (refresh token eskirgan yoki bekor qilingan)
  useEffect(() => {
    setSessionExpiredHandler(() => {
      if (statusRef.current === "authenticated") {
        toast.info("Sessiya tugadi. Iltimos, qaytadan kiring.");
      }
      clearSession();
    });
    return () => setSessionExpiredHandler(null);
  }, [clearSession, toast]);

  // Boshqa tablardagi login/logout
  useEffect(() => {
    return subscribeSessionEvents((event) => {
      if (event === "logout") {
        clearSession();
      } else if (event === "login" && statusRef.current !== "authenticated") {
        void restoreSession();
      }
    });
  }, [clearSession, restoreSession]);

  const login = useCallback(
    async (payload: LoginPayload) => {
      const data = await authApi.login(payload);

      if (!isStaffRole(data.user.role)) {
        // oddiy user to'g'ri parol bilan kirsa ham, sessiyasini darhol yopamiz
        await authApi.logout().catch(() => undefined);
        tokenStore.clear();
        throw new AccessDeniedError();
      }

      tokenStore.set(data.access);
      queryClient.clear();
      setState({ status: "authenticated", user: data.user });
      broadcastSessionEvent("login");
    },
    [queryClient],
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // server javob bermasa ham, lokal sessiyani baribir tozalaymiz
    }
    clearSession();
    broadcastSessionEvent("logout");
  }, [clearSession]);

  const setUser = useCallback((user: User) => {
    setState((prev) => (prev.status === "authenticated" ? { ...prev, user } : prev));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status: state.status,
      user: state.user,
      isSuperadmin: state.user?.role === "superadmin",
      login,
      logout,
      setUser,
    }),
    [state, login, logout, setUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
