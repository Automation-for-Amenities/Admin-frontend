import { api, post, raw, ApiError } from "../client";
import type { Role } from "../types";
import type {
  Options,
  Pricing,
  Retention,
  Upload,
} from "@/components/features/settings/forms";

export interface Account {
  user_id: string;
  full_name: string;
  phone: string;
  email: string;
  role: Role;
  is_active: boolean;
}
export interface AuditEntry {
  log_id: string;
  timestamp: string;
  actor: { type: string; user_id: string | null };
  action: string;
  order_id: string | null;
}
export interface Summary {
  orders_total: number;
  files_total: number;
  revenue_total: string;
  pages_printed: number;
}
export interface Health {
  status: string;
  database: { status: string };
  storage: { percent_used: number };
  deletion_scheduler: { status: string; overdue_expired_orders: number };
}
export type Section =
  "retention" | "upload-limits" | "print-options" | "pricing-rules";
type Config = {
  version?: string;
  retention: Retention;
  upload_limits: Upload;
  print_options: Options;
  pricing: Pricing;
};

export const users = (q: string, page: number) =>
  api<{ users: Account[] }>(
    `/admin/users?${new URLSearchParams({ q, page: String(page), page_size: "20" })}`,
  ); // D-01
export const createUser = (body: object) => post("/admin/users", body); // D-02
export const updateUser = (
  id: string,
  body: Partial<Pick<Account, "role" | "is_active">>,
) => api(`/admin/users/${id}`, { method: "PATCH", body: JSON.stringify(body) }); // D-04
export const resetPassword = (id: string) =>
  post<{ temporary_password: string }>(`/admin/users/${id}/reset-password`, {}); // D-05
export async function getConfig() {
  // D-10
  const res = await raw("/admin/config");
  const body = await res.json().catch(() => null);
  if (!res.ok || !body || body.success === false)
    throw new ApiError(
      res.status,
      body?.error?.message ?? "Could not load settings.",
    );
  const root = body.data ?? body;
  const data = (root.config ?? root) as Config;
  const etag =
    res.headers.get("ETag") ?? (data.version ? `"${data.version}"` : "");
  return { data, etag };
}
export const saveConfig = (section: Section, body: string, etag: string) =>
  api(`/admin/config/${section}`, {
    method: "PUT",
    body,
    headers: etag ? { "If-Match": etag } : undefined,
  }); // D-11 to D-14
export const audit = (page: number) =>
  api<{ entries: AuditEntry[] }>(`/admin/audit-logs?page=${page}&page_size=50`); // D-15
export const summary = (from: string, to: string) =>
  api<Summary>(`/admin/reports/summary?from=${from}&to=${to}`); // D-16
export const health = () => api<Health>("/admin/system/health"); // D-17
export const overrideStatus = (id: string, status: string, reason: string) =>
  post(`/admin/orders/${id}/status`, { status, reason }); // D-08
export const extendRetention = (
  id: string,
  additional_hours: number,
  reason: string,
) =>
  post<{ retention_expires_at: string }>(
    `/admin/orders/${id}/extend-retention`,
    { additional_hours, reason },
  ); // D-09
export interface Feedback {
  feedback_id: string;
  message: string;
  rating?: number;
  created_at: string;
}
export interface Capabilities {
  paper_sizes: string[];
  colour: boolean;
  duplex: boolean;
  staple: boolean;
}
export type PrinterStatus = "online" | "offline" | "disabled";
export interface Printer {
  printer_id: string;
  name: string;
  queue_name: string;
  status: PrinterStatus;
  capabilities: Capabilities;
}
export async function printers(): Promise<Printer[]> {
  const r = await api<Printer[] | { printers: Printer[] }>("/admin/printers");
  return Array.isArray(r) ? r : r.printers;
}
export const createPrinter = (p: Printer) => post("/admin/printers", p); // PrinterCreateIn
export const updatePrinter = (
  id: string,
  p: Partial<Omit<Printer, "printer_id">>,
) =>
  // PrinterUpdateIn
  api(`/admin/printers/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(p),
  });
export const feedback = (page: number) =>
  api<{ entries: Feedback[] }>(`/admin/feedback?page=${page}&page_size=20`);
