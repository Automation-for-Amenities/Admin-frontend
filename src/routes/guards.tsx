import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/store/auth";

export function RequireAuth() {
  const status = useAuth((s) => s.status);
  const location = useLocation();
  const mustChange = useAuth((s) => s.user?.must_change_password);
  if (status === "in" && mustChange && location.pathname !== "/change-password") return <Navigate to="/change-password" replace />;
  return status === "in" ? <Outlet /> : <Navigate to="/login" replace state={{ from: location.pathname }} />;
}
// UI convenience only: the API must still enforce roles (AC-3.3).
export function RequireAdmin() {
  const role = useAuth((s) => s.user?.role);
  return role === "administrator" ? <Outlet /> : <Navigate to="/orders" replace />;
}
export function GuestOnly() {
  const status = useAuth((s) => s.status);
  const from = (useLocation().state as { from?: string } | null)?.from;
  return status === "in" ? <Navigate to={from ?? "/orders"} replace /> : <Outlet />;
}
