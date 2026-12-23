import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { QrScanner } from "@/components/features/QrScanner";
import { useOrderSearch } from "@/store/orderSearch";
import * as staff from "@/lib/api/endpoints/staff";
import type { OrderRow } from "@/lib/api/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { label } from "@/components/features/OrderDetail";

export default function OrdersPage() {
  const [rows, setRows] = useState<OrderRow[]>([]);
  const [error, setError] = useState("");
  const { query, setQuery } = useOrderSearch();
  const navigate = useNavigate();

  useEffect(() => {
    setError("");
    staff.search(query).then((r) => setRows(r.orders)).catch((e: Error) => setError(e.message));
  }, [query]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = String(f.get("q")).trim();
    const by = String(f.get("by"));
    if (by !== "code" || !text) return setQuery(text ? { [by]: text } : {});
    await openByCode(text);
  }
  // the pickup code is never put in the URL, only the order id
  async function openByCode(code: string) {
    setError("");
    try { navigate(`/orders/${(await staff.lookup(code)).order.order_id}`); }
    catch (err) { setError((err as Error).message); }
  }
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Orders</h1>
      <form onSubmit={submit} className="flex flex-wrap gap-2">
        <select name="by" aria-label="Search by" className="rounded-lg border border-border bg-background px-3 text-sm">
          <option value="code">Pickup code</option><option value="phone">Phone</option><option value="name">Name</option>
        </select>
        <Input name="q" aria-label="Search" className="flex-1" />
        <Button type="submit">Find</Button>
      </form>
      <QrScanner onCode={openByCode} />
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[500px] text-left text-sm">
          <thead className="text-primary-light"><tr><th className="p-3">Customer</th><th>Files</th><th>Total</th><th>Status</th><th /></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.order_id} className="border-t border-white/10">
                <td className="p-3">{r.contact_name ?? "Guest"}</td><td>{r.item_count}</td><td>{r.total}</td>
                <td className="capitalize">{label(r.status)}</td>
                <td><Link className="text-primary-light underline" to={`/orders/${r.order_id}`}>Open</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="p-6 text-center text-muted-foreground">No orders found.</p>}
      </Card>
    </div>
  );
}
