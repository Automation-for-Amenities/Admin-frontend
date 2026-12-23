import type { FormEvent, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const selectClass = "h-11 rounded-lg border border-border bg-background px-3 text-sm";
export const Field = ({ label, children }: { label: string; children: ReactNode }) =>
  <label className="block space-y-1 text-sm font-semibold"><span>{label}</span>{children}</label>;
export const Num = ({ label, value, onChange, min = 1 }: { label: string; value: number; onChange: (n: number) => void; min?: number }) =>
  <Field label={label}><Input type="number" min={min} step={1} required value={Number.isNaN(value) ? "" : value} onChange={(e) => onChange(e.target.valueAsNumber)} /></Field>;
export function Checks<T extends string | number>({ label, options, value, onChange }: { label: string; options: T[]; value: T[]; onChange: (v: T[]) => void }) {
  return (
    <fieldset className="text-sm"><legend className="mb-1 font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-4">{options.map((o) => (
        <label key={o} className="flex items-center gap-2">
          <input type="checkbox" checked={value.includes(o)} onChange={(e) => onChange(e.target.checked ? [...value, o] : value.filter((x) => x !== o))} />
          {String(o).replaceAll("_", " ")}
        </label>))}
      </div>
    </fieldset>
  );
}
export const SaveForm = ({ onSave, children }: { onSave: () => void; children: ReactNode }) => (
  <form className="space-y-4" onSubmit={(e: FormEvent) => { e.preventDefault(); onSave(); }}>{children}<Button type="submit">Save settings</Button></form>
);
