import { useEffect, useRef, useState } from "react";
import * as staff from "@/lib/api/endpoints/staff";
import type { Order, OrderStatus, Printer } from "@/lib/api/types";
import { uuid } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const NEXT: Partial<Record<OrderStatus, OrderStatus>> = { paid: "printing", printing: "ready_for_collection", ready_for_collection: "collected" };
export const label = (s: string) => s.replaceAll("_", " ");

export function OrderDetail({ order, reload }: { order: Order; reload: () => Promise<void> }) {
  const [list, setList] = useState<Printer[]>([]);
  const [printer, setPrinter] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const keys = useRef<Record<string, string>>({}); // reused on retry, cleared on success
  const id = order.order_id;
  const next = NEXT[order.status];

  useEffect(() => {
    staff.printers().then((r) => { setList(r.printers); setPrinter(r.printers[0]?.printer_id ?? ""); })
      .catch((e: Error) => setNote(e.message));
  }, []);

  async function run(action: () => Promise<unknown>) {
    setBusy(true); setNote("");
    try { await action(); await reload(); }
    catch (e) { setNote((e as Error).message); }
    finally { setBusy(false); }
  }
  const once = (name: string, fn: (key: string) => Promise<void>) => async () => {
    await fn((keys.current[name] ??= uuid()));
    delete keys.current[name];
  };

  return (
    <Card className="space-y-4">
      <h2 className="text-lg font-extrabold capitalize">{order.contact?.name ?? "Guest"}, {label(order.status)}</h2>
      <p className="text-sm text-muted-foreground">{order.pricing.currency} {order.pricing.total}, {order.payment_status}</p>
      {order.items.map((i) => (
        <div key={i.item_id} className="flex flex-wrap items-center gap-2 border-t border-border pt-3 text-sm">
          <div className="min-w-0 flex-1">
            <p className="break-all font-semibold">{i.original_filename} ({i.page_count} pages)</p>
            <p className="text-muted-foreground">{Object.entries(i.settings).map(([k, v]) => `${label(k)}: ${label(String(v))}`).join(", ")}</p>
          </div>
          <Button variant="outline" disabled={busy} onClick={() => run(() => staff.download(id, i.item_id, i.original_filename))}>Download</Button>
          <Button variant="outline" disabled={busy || i.printed} onClick={() => run(() => staff.markPrinted(id, i.item_id))}>{i.printed ? "Printed" : "Mark printed"}</Button>
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" disabled={busy} onClick={() => run(() => staff.downloadAll(id))}>Download all (ZIP)</Button>
        <select aria-label="Printer" value={printer} onChange={(e) => setPrinter(e.target.value)} className="rounded-lg border border-border bg-background px-3 text-sm">
          {list.map((p) => <option key={p.printer_id} value={p.printer_id}>{p.name} ({p.status})</option>)}
        </select>
        <Button disabled={busy || !printer} onClick={() => run(once(`print-${printer}`, async (k) => {
          const { jobs } = await staff.print(id, printer, k);
          const flags = jobs.flatMap((j) => j.flagged_settings.map((f) => f.reason));
          setNote(flags.length ? `Sent. Apply by hand: ${flags.join(" ")}` : "Sent to printer.");
        }))}>Print all</Button>
        {order.payment_status === "unpaid" && <Button variant="outline" disabled={busy} onClick={() => confirm("Record counter payment?") && run(once("pay", async (k) => { await staff.pay(id, order.pricing.total, k); }))}>Record payment</Button>}
        {next && <Button variant="outline" disabled={busy} onClick={() => run(() => staff.setStatus(id, next))}>Mark {label(next)}</Button>}
      </div>
      {note && <p role="status" className="text-sm text-primary-light">{note}</p>}
    </Card>
  );
}
