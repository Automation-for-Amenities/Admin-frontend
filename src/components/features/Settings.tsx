import { useCallback, useEffect, useState } from "react";
import * as admin from "@/lib/api/endpoints/admin";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const sections: admin.Section[] = [
  "retention",
  "upload-limits",
  "print-options",
  "pricing-rules",
];
// D-10 does not return the current price rules, so this starts as an empty template.
const PRICING = JSON.stringify(
  { currency: "INR", rules: [], finishing_fees: {} },
  null,
  2,
);

export function Settings() {
  const [section, setSection] = useState<admin.Section>("retention");
  const [text, setText] = useState("");
  const [etag, setEtag] = useState("");
  const [note, setNote] = useState("");

  const load = useCallback(async () => {
    setText("");
    setEtag("");
    const { data, etag } = await admin.getConfig();
    const key = section.replace("-", "_") as
      "retention" | "upload_limits" | "print_options";
    setText(
      section === "pricing-rules"
        ? PRICING
        : JSON.stringify(data[key], null, 2),
    );
    setEtag(etag);
  }, [section]);
  useEffect(() => {
    setNote("");
    load().catch((e: Error) => setNote(e.message));
  }, [load]);

  async function save() {
    try {
      const value = JSON.parse(text);
      if (section === "pricing-rules" && !value.rules?.length)
        throw new Error("Add at least one price rule.");
      if (!confirm("Save these settings?")) return;
      await admin.saveConfig(section, text, etag);
      if (section !== "pricing-rules") await load();
      else setEtag((await admin.getConfig()).etag);
      setNote("Settings saved.");
    } catch (e) {
      setNote((e as Error).message);
    }
  }
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Settings</h1>
      <div className="flex flex-wrap gap-2">
        {sections.map((s) => (
          <Button
            key={s}
            variant={s === section ? "default" : "outline"}
            onClick={() => setSection(s)}
          >
            {s.replace("-", " ")}
          </Button>
        ))}
      </div>
      <Card className="space-y-3">
        <textarea
          aria-label="Settings as JSON"
          spellCheck={false}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="h-96 w-full rounded-lg border border-white/15 bg-white/5 p-3 text-sm"
        />
        <Button disabled={!etag} onClick={save}>
          Save settings
        </Button>
        {note && (
          <p role="status" className="text-sm text-primary-light">
            {note}
          </p>
        )}
      </Card>
    </div>
  );
}
