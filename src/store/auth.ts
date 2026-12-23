import { create } from "zustand";
import * as auth from "@/lib/api/endpoints/auth";
import { PROFILE_KEY, getRefreshToken, onSessionExpired, refresh, setTokens } from "@/lib/api/client";
import type { User } from "@/lib/api/types";

const staffOnly = (u: User) => {
  if (u.role === "account_holder") { setTokens(null); throw new Error("This portal is for staff and administrators only."); }
  return u;
};
const readProfile = (): Partial<User> => {
  try { return JSON.parse(localStorage.getItem(PROFILE_KEY) ?? "{}") ?? {}; } catch { return {}; }
};
const saveProfile = (u: User) => { localStorage.setItem(PROFILE_KEY, JSON.stringify(u)); return u; };

// A-05 should return the user with a role. Some servers nest it under "user" or omit fields,
// so fill the gaps from the profile saved at sign-in (same user only).
async function currentUser(): Promise<User> {
  const res = (await auth.me()) as User & { user?: User };
  const fresh = res.user ?? res;
  const saved = readProfile();
  const same = !fresh.user_id || fresh.user_id === saved.user_id;
  return saveProfile({ ...(same ? saved : {}), ...fresh } as User);
}

interface AuthState {
  user: User | null; status: "loading" | "in" | "out" | "offline";
  restore: () => Promise<void>;
  login: (id: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  changePassword: (current: string, next: string) => Promise<void>;
}
export const useAuth = create<AuthState>((set) => ({
  user: null, status: "loading",
  restore: async () => {
    set({ status: "loading" });
    if (!getRefreshToken()) return set({ status: "out" });
    try {
      if (!(await refresh())) return set({ status: "out" });
      set({ user: staffOnly(await currentUser()), status: "in" });
    } catch { set({ status: getRefreshToken() ? "offline" : "out" }); }
  },
  login: async (id, password) => {
    const r = await auth.login(id, password);
    setTokens(r);
    set({ user: saveProfile(staffOnly(r.user)), status: "in" });
  },
  changePassword: async (current, next) => {
    setTokens(await auth.changePassword(current, next));
    set((s) => ({ user: s.user && saveProfile({ ...s.user, must_change_password: false }) }));
  },
  logout: async () => {
    await auth.logout().catch(() => {});
    setTokens(null);
    set({ user: null, status: "out" });
  },
}));
onSessionExpired(() => useAuth.setState({ user: null, status: "out" }));
// keep tabs in step when one signs out
window.addEventListener("storage", () => {
  if (!getRefreshToken()) { setTokens(null); useAuth.setState({ user: null, status: "out" }); }
});
