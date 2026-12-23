import { useState, type FormEvent } from "react";
import * as admin from "@/lib/api/endpoints/admin";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const statuses = ["awaiting_payment", "paid", "printing", "ready_for_collection", "collected"];

export function AdminOrderActions({ orderId, reload }: { orderId: string; reload: () => Promise<void> }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>, action: (f: FormData) => Promise<string>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (!confirm("Apply this change to the order?")) return;
    setBusy(true); setNote("");
    try { setNote(await action(data)); form.reset(); await reload(); }
    catch (err) { setNote((err as Error).message); }
    finally { setBusy(false); }
  }
  return (
    <Card className="space-y-4">
      <h2 className="text-lg font-extrabold">Administrator actions</h2>
      <form className="flex flex-wrap gap-2" onSubmit={(e) => submit(e, async (f) => {
        await admin.overrideStatus(orderId, String(f.get("status")), String(f.get("reason")));
        return "Status changed.";
      })}>
        <select name="status" aria-label="New status" className="rounded-lg border border-border bg-background px-3 text-sm">
          {statuses.map((s) => <option key={s} value={s}>{s.replaceAll("_", " ")}</option>)}
        </select>
        <Input name="reason" placeholder="Reason" aria-label="Reason for status change" required className="flex-1" />
        <Button type="submit" variant="outline" disabled={busy}>Override status</Button>
      </form>
      <form className="flex flex-wrap gap-2" onSubmit={(e) => submit(e, async (f) => {
        const r = await admin.extendRetention(orderId, Number(f.get("hours")), String(f.get("reason")));
        return `Files now expire ${new Date(r.retention_expires_at).toLocaleString()}.`;
      })}>
        <Input name="hours" type="number" min={1} step={1} placeholder="Extra hours" aria-label="Extra hours" required className="w-32" />
        <Input name="reason" placeholder="Reason" aria-label="Reason for extension" required className="flex-1" />
        <Button type="submit" variant="outline" disabled={busy}>Extend retention</Button>
      </form>
      {note && <p role="status" className="text-sm text-primary-light">{note}</p>}
    </Card>
  );
}
