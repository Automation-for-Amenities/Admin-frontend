import { useCallback, useEffect, useState, type FormEvent } from "react";
import * as staff from "@/lib/api/endpoints/staff";
import type { Order, OrderRow } from "@/lib/api/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { OrderDetail, label } from "./OrderDetail";

export function Orders() {
  const [rows, setRows] = useState<OrderRow[]>([]);
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState<Record<string, string>>({});

  const load = useCallback(
    async () => setRows((await staff.search(query)).orders),
    [query],
  );
  useEffect(() => {
    load().catch((e: Error) => setError(e.message));
  }, [load]);

  const show = async (p: Promise<{ order: Order }>) => {
    setError("");
    setOrder(null);
    try {
      setOrder((await p).order);
    } catch (e) {
      setError((e as Error).message);
    }
  };
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = String(f.get("q")).trim();
    const by = String(f.get("by"));
    if (by === "code" && text) void show(staff.lookup(text));
    else setQuery(text ? { [by]: text } : {});
  }
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Orders</h1>
      <form onSubmit={submit} className="flex flex-wrap gap-2">
        <select
          name="by"
          aria-label="Search by"
          className="rounded-lg border border-border bg-background px-3 text-sm"
        >
          <option value="code">Pickup code</option>
          <option value="phone">Phone</option>
          <option value="name">Name</option>
        </select>
        <Input name="q" aria-label="Search" className="flex-1" />
        <Button type="submit">Find</Button>
      </form>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {order && (
        <OrderDetail
          key={order.order_id}
          order={order}
          reload={async () => {
            setOrder((await staff.getOrder(order.order_id)).order);
            await load();
          }}
        />
      )}
      <Card className="overflow-x-auto">
        <table className="w-full min-w-125 text-left text-sm">
          <thead className="text-primary-light">
            <tr>
              <th className="p-3">Customer</th>
              <th>Files</th>
              <th>Total</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.order_id} className="border-t border-white/10">
                <td className="p-3">{r.contact_name ?? "Guest"}</td>
                <td>{r.item_count}</td>
                <td>{r.total}</td>
                <td className="capitalize">{label(r.status)}</td>
                <td>
                  <Button
                    variant="outline"
                    onClick={() => show(staff.getOrder(r.order_id))}
                  >
                    Open
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && (
          <p className="p-6 text-center text-muted-foreground">
            No orders found.
          </p>
        )}
      </Card>
    </div>
  );
}
