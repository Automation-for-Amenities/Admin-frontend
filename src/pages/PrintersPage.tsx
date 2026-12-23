import { useCallback, useEffect, useState, type FormEvent } from "react";
import * as admin from "@/lib/api/endpoints/admin";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const blank: admin.Printer = { printer_id: "", name: "", queue_name: "", status: "online", capabilities: { paper_sizes: ["A4"], colour: true, duplex: true, staple: false } };

export default function PrintersPage() {
  const [list, setList] = useState<admin.Printer[]>([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const load = useCallback(async () => setList(await admin.printers()), []);
  useEffect(() => { load().catch((e: Error) => setNote(e.message)); }, [load]);

  const reset = () => { setForm(blank); setEditing(null); };
  async function run(action: () => Promise<unknown>) {
    setNote("");
    try { await action(); await load(); return true; }
    catch (e) { setNote((e as Error).message); return false; }
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    const { printer_id, ...rest } = form;
    // the DTOs forbid extra fields, so send only these
    const { paper_sizes, colour, duplex, staple } = rest.capabilities;
    const body = { name: rest.name, queue_name: rest.queue_name, status: rest.status,
      capabilities: { paper_sizes: paper_sizes.map((s) => s.trim()).filter(Boolean), colour, duplex, staple } };
    if (await run(() => (editing ? admin.updatePrinter(editing, body) : admin.createPrinter({ printer_id, ...body })))) reset();
  }
  const cap = (patch: Partial<admin.Capabilities>) => setForm({ ...form, capabilities: { ...form.capabilities, ...patch } });
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Printers</h1>
      {note && <p role="alert" className="text-sm text-destructive">{note}</p>}
      <Card>
        <form className="space-y-3" onSubmit={submit}>
          {!editing && <Input aria-label="Printer ID" placeholder="Printer ID, for example prn_01" required minLength={3} maxLength={150} value={form.printer_id} onChange={(e) => setForm({ ...form, printer_id: e.target.value })} />}
          <Input aria-label="Name" placeholder="Name" required maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input aria-label="Queue name" placeholder="Print queue name on the server" required maxLength={120} value={form.queue_name} onChange={(e) => setForm({ ...form, queue_name: e.target.value })} />
          <Input aria-label="Paper sizes" placeholder="Paper sizes, comma separated" required value={form.capabilities.paper_sizes.join(",")} onChange={(e) => cap({ paper_sizes: e.target.value.split(",") })} />
          <select aria-label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as admin.PrinterStatus })} className="h-11 rounded-lg border border-border bg-background px-3 text-sm">
            <option value="online">online</option><option value="offline">offline</option><option value="disabled">disabled</option>
          </select>
          <div className="flex gap-4 text-sm">{(["colour", "duplex", "staple"] as const).map((k) => <label key={k} className="flex items-center gap-2"><input type="checkbox" checked={form.capabilities[k]} onChange={(e) => cap({ [k]: e.target.checked })} />{k}</label>)}</div>
          <div className="flex gap-2">
            <Button type="submit">{editing ? "Save printer" : "Add printer"}</Button>
            {editing && <Button variant="outline" onClick={reset}>Cancel</Button>}
          </div>
        </form>
      </Card>
      <Card>
        {!list.length && <p className="text-muted-foreground">No printers yet. Add one with the form.</p>}
        {list.map((p) => (
          <div key={p.printer_id} className="flex flex-wrap items-center gap-2 border-b border-white/10 py-3 text-sm">
            <span className="flex-1">{p.name} ({p.queue_name}), {p.status}</span>
            <Button variant="outline" onClick={() => { setEditing(p.printer_id); setForm({ ...p, capabilities: { ...blank.capabilities, ...p.capabilities } }); }}>Edit</Button>
            <Button variant="outline" onClick={() => run(() => admin.updatePrinter(p.printer_id, { status: p.status === "disabled" ? "online" : "disabled" }))}>{p.status === "disabled" ? "Enable" : "Disable"}</Button>
          </div>))}
      </Card>
    </div>
  );
}
