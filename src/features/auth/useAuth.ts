import { useContext } from "react";

import { AuthContext, type AuthContextValue } from "./authContext";

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth AuthProvider ichida ishlatilishi kerak");
  return context;
}

/** Faqat tizimga kirgan holatda ishlatiladigan sahifalar uchun: user aniq bor */
export function useCurrentUser() {
  const { user } = useAuth();
  if (!user) throw new Error("useCurrentUser faqat himoyalangan sahifalarda ishlatiladi");
  return user;
}
