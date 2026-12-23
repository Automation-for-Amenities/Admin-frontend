import { useCallback, useEffect, useState } from "react";
import * as admin from "@/lib/api/endpoints/admin";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { OptionsForm, PricingForm, RetentionForm, UploadForm } from "@/components/features/settings/forms";

const tabs: [admin.Section, string][] = [["retention", "Retention"], ["upload-limits", "Uploads"], ["print-options", "Print options"], ["pricing-rules", "Pricing"]];

export default function SettingsPage() {
  const [tab, setTab] = useState<admin.Section>("retention");
  const [config, setConfig] = useState<Awaited<ReturnType<typeof admin.getConfig>> | null>(null);
  const [note, setNote] = useState("");
  const load = useCallback(async () => setConfig(await admin.getConfig()), []);
  useEffect(() => { load().catch((e: Error) => setNote(e.message)); }, [load]);

  async function save(value: object) {
    if (!config || !confirm("Save these settings?")) return;
    setNote("");
    try {
      await admin.saveConfig(tab, JSON.stringify(value), config.etag);
      await load();
      setNote("Settings saved.");
    } catch (e) { setNote((e as Error).message); }
  }
  const d = config?.data;
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Settings</h1>
      <div className="flex flex-wrap gap-2">{tabs.map(([id, name]) => <Button key={id} variant={id === tab ? "default" : "outline"} onClick={() => { setTab(id); setNote(""); }}>{name}</Button>)}</div>
      {note && <p role="status" className="text-sm text-primary-light">{note}</p>}
      {d && <Card key={`${tab}-${config.etag}`}>
        {tab === "retention" && <RetentionForm initial={d.retention} onSave={save} />}
        {tab === "upload-limits" && <UploadForm initial={d.upload_limits} onSave={save} />}
        {tab === "print-options" && <OptionsForm initial={d.print_options} onSave={save} />}
        {tab === "pricing-rules" && <PricingForm initial={d.pricing} onSave={save} sizes={d.print_options.paper_sizes.filter((p) => p.enabled).map((p) => p.code)} finishing={d.print_options.finishing} />}
      </Card>}
    </div>
  );
}
