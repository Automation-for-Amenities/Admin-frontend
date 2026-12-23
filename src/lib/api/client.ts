import type { Tokens } from "./types";
const BASE = `${import.meta.env.VITE_API_BASE ?? ""}/api/v1`;
const KEY = "amenitiesRefreshToken";
export const PROFILE_KEY = "amenitiesAdminProfile";
let accessToken: string | null = null; // memory only
let inflight: Promise<boolean> | null = null;
let onExpired = () => {};

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
export const getRefreshToken = () => localStorage.getItem(KEY);
export const setTokens = (t: Tokens | null) => {
  accessToken = t?.access_token ?? null;
  if (t) localStorage.setItem(KEY, t.refresh_token);
  else { localStorage.removeItem(KEY); localStorage.removeItem(PROFILE_KEY); }
};
export const onSessionExpired = (fn: () => void) => { onExpired = fn; };

async function send(path: string, init: RequestInit) {
  const headers = new Headers(init.headers);
  if (init.body) headers.set("Content-Type", "application/json");
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
  try { return await fetch(BASE + path, { ...init, headers }); }
  catch { throw new ApiError(0, "Cannot reach the server. Check that the API is running."); }
}

async function parse<T>(res: Response): Promise<T> {
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.success)
    throw new ApiError(res.status, body?.error?.message ?? (Array.isArray(body?.detail)
      ? body.detail.map((d: { loc: string[]; msg: string }) => `${d.loc.at(-1)}: ${d.msg}`).join(", ")
      : body?.detail) ?? `Request failed (${res.status})`);
  return body.data as T;
}

async function doRefresh(): Promise<boolean> {
  const token = getRefreshToken(); // read inside the lock: another tab may have rotated it
  if (!token) return false;
  const res = await send("/auth/refresh", { method: "POST", body: JSON.stringify({ refresh_token: token }) });
  if (res.status === 401 || res.status === 403) {
    if (getRefreshToken() !== token) return doRefresh();
    setTokens(null);
    return false;
  }
  setTokens(await parse<Tokens>(res)); // other errors throw and keep the session
  return true;
}

/** One refresh at a time, because the server rotates the refresh token (A-03). */
export function refresh(): Promise<boolean> {
  inflight ??= Promise.resolve(
    navigator.locks ? navigator.locks.request(KEY, doRefresh) : doRefresh(),
  ).finally(() => { inflight = null; });
  return inflight;
}

export async function raw(path: string, init: RequestInit = {}): Promise<Response> {
  const used = accessToken;
  let res = await send(path, init);
  if (res.status === 401 && !path.startsWith("/auth/login")) {
    // skip refreshing if a parallel request already did
    if (used !== accessToken || (await refresh())) res = await send(path, init);
    if (res.status === 401) { setTokens(null); onExpired(); }
  }
  return res;
}
export const api = async <T>(path: string, init?: RequestInit) => parse<T>(await raw(path, init));
export const post = <T>(path: string, body: unknown, headers?: HeadersInit) =>
  api<T>(path, { method: "POST", body: JSON.stringify(body), headers });
