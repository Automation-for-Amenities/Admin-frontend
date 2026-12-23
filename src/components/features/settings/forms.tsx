import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checks, Field, Num, SaveForm, selectClass } from "./fields";

export interface Retention { retention_hours: number; deletion_tolerance_minutes: number; audit_log_retention_days: number }
export interface Upload { allowed_file_types: string[]; max_file_size_mb: number; max_files_per_order: number }
export interface Options {
  paper_sizes: { code: string; label?: string; enabled: boolean; default?: boolean }[];
  orientations?: string[];
  colour_modes: string[]; sides: string[]; max_copies: number; pages_per_sheet: number[]; finishing: string[];
  incompatible_combinations: { when: Record<string, string | number>; reason: string }[];
  defaults: Record<string, string | number>;
}
export interface Pricing { currency: string; rules?: { name: string; match: Record<string, string>; unit_price: string }[]; finishing_fees?: Record<string, string> }
type Props<T> = { initial: T; onSave: (v: T) => void };

export function RetentionForm({ initial, onSave }: Props<Retention>) {
  const [v, set] = useState(initial);
  return (
    <SaveForm onSave={() => onSave(v)}>
      <Num label="Keep files for (hours), new orders only" value={v.retention_hours} onChange={(n) => set({ ...v, retention_hours: n })} />
      <Num label="Deletion tolerance (minutes)" value={v.deletion_tolerance_minutes} onChange={(n) => set({ ...v, deletion_tolerance_minutes: n })} />
      <Num label="Keep audit log (days)" value={v.audit_log_retention_days} onChange={(n) => set({ ...v, audit_log_retention_days: n })} />
    </SaveForm>
  );
}
export function UploadForm({ initial, onSave }: Props<Upload>) {
  const [v, set] = useState(initial);
  const types = [...new Set([...initial.allowed_file_types, "pdf", "docx", "jpg", "png"])];
  return (
    <SaveForm onSave={() => v.allowed_file_types.length ? onSave(v) : alert("Allow at least one file type.")}>
      <Checks label="Allowed file types" options={types} value={v.allowed_file_types} onChange={(x) => set({ ...v, allowed_file_types: x })} />
      <Num label="Largest file (MB)" value={v.max_file_size_mb} onChange={(n) => set({ ...v, max_file_size_mb: n })} />
      <Num label="Most files per order" value={v.max_files_per_order} onChange={(n) => set({ ...v, max_files_per_order: n })} />
    </SaveForm>
  );
}
const keys = ["paper_size", "colour_mode", "sides", "orientation", "pages_per_sheet", "finishing"];
export function OptionsForm({ initial, onSave }: Props<Options>) {
  const [v, set] = useState(initial);
  const [size, setSize] = useState("");
  const [rule, setRule] = useState({ a: "paper_size", av: "", b: "finishing", bv: "", reason: "" });
  const sizes = v.paper_sizes.filter((p) => p.enabled).map((p) => p.code);
  const choices: Record<string, (string | number)[]> = { paper_size: sizes, colour_mode: v.colour_modes, sides: v.sides, orientation: v.orientations ?? ["auto", "portrait", "landscape"], pages_per_sheet: v.pages_per_sheet, finishing: v.finishing };
  const typed = (k: string, x: string) => (k === "pages_per_sheet" ? Number(x) : x);

  function save() {
    const bad = Object.entries(choices).find(([k, list]) => !list.includes(v.defaults[k]!));
    if (bad) return alert(`The default ${bad[0].replaceAll("_", " ")} must be one of the enabled values.`);
    if (Number(v.defaults.copies) > v.max_copies) return alert("Default copies is above the maximum.");
    onSave({ ...v, paper_sizes: v.paper_sizes.map((p) => ("default" in p ? { ...p, default: p.code === v.defaults.paper_size } : p)) });
  }
  return (
    <SaveForm onSave={save}>
      <Checks label="Paper sizes" options={v.paper_sizes.map((p) => p.code)} value={sizes} onChange={(x) => set({ ...v, paper_sizes: v.paper_sizes.map((p) => ({ ...p, enabled: x.includes(p.code) })) })} />
      <div className="flex gap-2"><Input aria-label="New paper size" placeholder="New paper size, for example Legal" value={size} onChange={(e) => setSize(e.target.value)} />
        <Button variant="outline" onClick={() => { const code = size.trim(); if (code && !v.paper_sizes.some((p) => p.code === code)) set({ ...v, paper_sizes: [...v.paper_sizes, { code, label: code, enabled: true }] }); setSize(""); }}>Add size</Button></div>
      <Checks label="Colour modes" options={["bw", "colour"]} value={v.colour_modes} onChange={(x) => set({ ...v, colour_modes: x })} />
      <Checks label="Sides" options={["single", "double_long_edge", "double_short_edge"]} value={v.sides} onChange={(x) => set({ ...v, sides: x })} />
      {v.orientations && <Checks label="Orientations" options={["auto", "portrait", "landscape"]} value={v.orientations} onChange={(x) => set({ ...v, orientations: x })} />}
      <Checks label="Pages per sheet" options={[1, 2, 4]} value={v.pages_per_sheet} onChange={(x) => set({ ...v, pages_per_sheet: x })} />
      <Checks label="Finishing" options={[...new Set([...initial.finishing, "none", "staple"])]} value={v.finishing} onChange={(x) => set({ ...v, finishing: x })} />
      <Num label="Maximum copies" value={v.max_copies} onChange={(n) => set({ ...v, max_copies: n })} />
      <div className="grid gap-3 sm:grid-cols-3">
        {Object.entries(choices).map(([k, list]) => (
          <Field key={k} label={`Default ${k.replaceAll("_", " ")}`}>
            <select className={`${selectClass} w-full`} value={v.defaults[k]} onChange={(e) => set({ ...v, defaults: { ...v.defaults, [k]: typed(k, e.target.value) } })}>
              {list.map((o) => <option key={o}>{o}</option>)}
            </select>
          </Field>))}
        <Num label="Default copies" value={Number(v.defaults.copies)} onChange={(n) => set({ ...v, defaults: { ...v.defaults, copies: n } })} />
      </div>
      <p className="text-sm font-semibold">Combinations that are not allowed</p>
      {v.incompatible_combinations.map((c, i) => (
        <div key={i} className="flex items-center gap-2 text-sm"><span className="flex-1">{Object.entries(c.when).map(([k, x]) => `${k} = ${x}`).join(" and ")}: {c.reason}</span>
          <Button variant="ghost" onClick={() => set({ ...v, incompatible_combinations: v.incompatible_combinations.filter((_, j) => j !== i) })}>Remove</Button></div>))}
      <div className="flex flex-wrap gap-2">
        {(["a", "b"] as const).map((s) => (
          <div key={s} className="flex gap-1">
            <select aria-label="Setting" className={selectClass} value={rule[s]} onChange={(e) => setRule({ ...rule, [s]: e.target.value })}>{keys.map((k) => <option key={k}>{k}</option>)}</select>
            <Input aria-label="Value" placeholder="Value" value={rule[`${s}v`]} onChange={(e) => setRule({ ...rule, [`${s}v`]: e.target.value })} />
          </div>))}
        <Input aria-label="Reason" placeholder="Reason shown to the customer" value={rule.reason} onChange={(e) => setRule({ ...rule, reason: e.target.value })} />
        <Button variant="outline" disabled={!rule.av || !rule.bv || !rule.reason || rule.a === rule.b} onClick={() => {
          set({ ...v, incompatible_combinations: [...v.incompatible_combinations, { when: { [rule.a]: typed(rule.a, rule.av), [rule.b]: typed(rule.b, rule.bv) }, reason: rule.reason }] });
          setRule({ ...rule, av: "", bv: "", reason: "" });
        }}>Add combination</Button>
      </div>
    </SaveForm>
  );
}
export function PricingForm({ initial, onSave, sizes, finishing }: Props<Pricing> & { sizes: string[]; finishing: string[] }) {
  const [rules, setRules] = useState(initial.rules ?? []);
  const [fees, setFees] = useState(initial.finishing_fees ?? {});
  const edit = (i: number, patch: object) => setRules(rules.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const money = { type: "number", min: 0, step: "0.01", required: true } as const;
  return (
    <SaveForm onSave={() => rules.length ? onSave({ currency: initial.currency, rules, finishing_fees: fees }) : alert("Add at least one price rule.")}>
      {!initial.rules && <p role="alert" className="text-sm text-destructive">The server did not return the current prices. Saving replaces all of them.</p>}
      {rules.map((r, i) => (
        <div key={i} className="flex flex-wrap gap-2">
          <Input className="flex-1" aria-label="Rule name" placeholder="Rule name" required value={r.name} onChange={(e) => edit(i, { name: e.target.value })} />
          {([["paper_size", sizes], ["colour_mode", ["bw", "colour"]]] as const).map(([k, list]) => (
            <select key={k} aria-label={k} required className={selectClass} value={r.match[k] ?? ""} onChange={(e) => edit(i, { match: { ...r.match, [k]: e.target.value } })}>
              <option value="">Choose {k.replace("_", " ")}</option>{list.map((o) => <option key={o}>{o}</option>)}
            </select>))}
          <Input {...money} className="w-28" aria-label="Price per printed side" placeholder={initial.currency} value={r.unit_price} onChange={(e) => edit(i, { unit_price: e.target.value })} />
          <Button variant="ghost" onClick={() => setRules(rules.filter((_, j) => j !== i))}>Remove</Button>
        </div>))}
      <Button variant="outline" onClick={() => setRules([...rules, { name: "", match: {}, unit_price: "" }])}>Add price rule</Button>
      {finishing.filter((f) => f !== "none").map((f) => (
        <Field key={f} label={`${f} fee (${initial.currency})`}><Input {...money} value={fees[f] ?? ""} onChange={(e) => setFees({ ...fees, [f]: e.target.value })} /></Field>))}
    </SaveForm>
  );
}
