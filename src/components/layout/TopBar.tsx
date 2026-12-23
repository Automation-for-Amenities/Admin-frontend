import { Link } from "react-router-dom";
import { Crown, LogOut } from "lucide-react";
import { useAuth } from "@/store/auth";
import { Button } from "@/components/ui/button";
export function TopBar() {
  const { user, logout } = useAuth();
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-border bg-[#050A15]/95 px-[5%] py-4">
      <span className="flex items-center gap-2 font-extrabold"><Crown className="text-primary-light" />Amenities</span>
      <span className="flex items-center gap-3 text-sm">{user?.full_name}
        <Link to="/change-password" className="text-primary-light underline">Change password</Link>
        <Button variant="ghost" onClick={logout}><LogOut className="size-4" />Sign out</Button></span>
    </header>
  );
}
