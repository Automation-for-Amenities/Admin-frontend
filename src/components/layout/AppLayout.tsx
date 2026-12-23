import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "@/store/auth";
import { cn } from "@/lib/utils";
import { TopBar } from "./TopBar";

const links = [
  { to: "/orders", label: "Orders" },
  { to: "/dashboard", label: "Dashboard", admin: true },
  { to: "/printers", label: "Printers", admin: true },
  { to: "/feedback", label: "Feedback", admin: true },
  { to: "/users", label: "Users", admin: true },
  { to: "/settings", label: "Settings", admin: true },
  { to: "/audit", label: "Audit log", admin: true },
];
export function AppLayout() {
  const isAdmin = useAuth((s) => s.user?.role === "administrator");
  return (
    <>
      <TopBar />
      <main className="mx-auto max-w-6xl space-y-6 px-[5%] py-8">
        <nav className="flex flex-wrap gap-2">
          {links.filter((l) => isAdmin || !l.admin).map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => cn("rounded-lg border border-border px-4 py-2 text-sm font-semibold text-primary-light", isActive && "border-primary bg-primary text-primary-foreground")}>{l.label}</NavLink>
          ))}
        </nav>
        <Outlet />
      </main>
    </>
  );
}
