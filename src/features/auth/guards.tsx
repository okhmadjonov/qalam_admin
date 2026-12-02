import { Navigate, Outlet, useLocation } from "react-router";

import { PageLoader } from "@/components/ui";
import ForbiddenPage from "@/pages/ForbiddenPage";
import type { Role } from "@/types/api";
import { getSafeRedirect } from "@/utils/url";

import { useAuth } from "./useAuth";

/** Faqat tizimga kirganlar uchun sahifalar */
export function RequireAuth() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === "loading") return <PageLoader fullscreen label="Sessiya tekshirilmoqda..." />;
  if (status === "unauthenticated") {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }
  return <Outlet />;
}

/** Faqat ko'rsatilgan rollar uchun sahifalar */
export function RequireRole({ roles }: { roles: Role[] }) {
  const { user } = useAuth();
  if (!user || !roles.includes(user.role)) return <ForbiddenPage />;
  return <Outlet />;
}

/** Login sahifasi: kirgan user uni ko'rmasligi kerak */
export function GuestOnly() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === "loading") return <PageLoader fullscreen />;
  if (status === "authenticated") {
    const from = (location.state as { from?: unknown } | null)?.from;
    return <Navigate to={getSafeRedirect(from)} replace />;
  }
  return <Outlet />;
}
