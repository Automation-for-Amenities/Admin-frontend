import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "@/store/auth";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { GuestOnly, RequireAdmin, RequireAuth } from "@/routes/guards";
import LoginPage from "@/pages/LoginPage";
import OrdersPage from "@/pages/OrdersPage";
import OrderPage from "@/pages/OrderPage";
import DashboardPage from "@/pages/DashboardPage";
import UsersPage from "@/pages/UsersPage";
import SettingsPage from "@/pages/SettingsPage";
import AuditPage from "@/pages/AuditPage";

import PrintersPage from "@/pages/PrintersPage";
import FeedbackPage from "@/pages/FeedbackPage";
import ChangePasswordPage from "@/pages/ChangePasswordPage";

export default function App() {
  const { status, restore } = useAuth();
  useEffect(() => { void restore(); }, [restore]);
  // wait for the session before routing, so a reload keeps the current page
  if (status === "loading") return <p className="p-10 text-center">Loading…</p>;
  if (status === "offline") return <div className="space-y-3 p-10 text-center"><p>Cannot reach the server.</p><Button onClick={restore}>Try again</Button></div>;
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<GuestOnly />}><Route path="/login" element={<LoginPage />} /></Route>
        <Route element={<RequireAuth />}>
          <Route element={<AppLayout />}>
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/orders/:orderId" element={<OrderPage />} />
            <Route path="/change-password" element={<ChangePasswordPage />} />
            <Route element={<RequireAdmin />}>
              <Route path="/printers" element={<PrintersPage />} />
              <Route path="/feedback" element={<FeedbackPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/users" element={<UsersPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/audit" element={<AuditPage />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/orders" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
