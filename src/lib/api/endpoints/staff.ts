import { api, post, raw, ApiError } from "../client";
import type { Order, OrderRow, OrderStatus, Printer, PrintJob } from "../types";
const o = (id: string) => `/staff/orders/${encodeURIComponent(id)}`;
export const lookup = (code: string) => post<{ order: Order }>("/staff/orders/lookup", { code }); // S-01
export const search = (q: Record<string, string>) => api<{ orders: OrderRow[] }>(`/staff/orders?${new URLSearchParams(q)}`); // S-02
export const getOrder = (id: string) => api<{ order: Order }>(o(id)); // S-03
export const printers = () => api<{ printers: Printer[] }>("/staff/printers"); // S-06
export const print = (id: string, printer_id: string, key: string) =>
  post<{ jobs: PrintJob[] }>(`${o(id)}/print`, { printer_id, item_ids: "all" }, { "Idempotency-Key": key }); // S-07
export const markPrinted = (id: string, item: string) => post(`${o(id)}/items/${item}/printed`, { printed: true }); // S-08
export const pay = (id: string, amount: string, key: string) =>
  post(`${o(id)}/payments`, { method: "counter", amount, reference: null }, { "Idempotency-Key": key }); // S-09
export const setStatus = (id: string, status: OrderStatus) => post(`${o(id)}/status`, { status }); // S-10
async function save(path: string, name: string) {
  const res = await raw(path);
  if (!res.ok) throw new ApiError(res.status, res.status === 410 ? "Order expired. The files are no longer available." : "Download failed.");
  const url = URL.createObjectURL(await res.blob());
  Object.assign(document.createElement("a"), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export const download = (id: string, item: string, name: string) => save(`${o(id)}/items/${item}/file`, name); // S-04
export const downloadAll = (id: string) => save(`${o(id)}/files/archive`, `order-${id}.zip`); // S-05
