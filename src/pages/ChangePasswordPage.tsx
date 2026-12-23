import { useState, type FormEvent } from "react";
import { useAuth } from "@/store/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function ChangePasswordPage() {
  const change = useAuth((s) => s.changePassword);
  const [note, setNote] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const next = String(f.get("next"));
    if (next !== f.get("confirm")) return setNote("The new passwords do not match.");
    try { await change(String(f.get("current")), next); form.reset(); setNote("Password changed."); }
    catch (err) { setNote((err as Error).message); }
  }
  return (
    <Card className="mx-auto max-w-md">
      <h1 className="mb-4 text-2xl font-extrabold">Change password</h1>
      <form onSubmit={submit} className="space-y-3">
        <Input name="current" type="password" aria-label="Current password" placeholder="Current password" autoComplete="current-password" required />
        <Input name="next" type="password" aria-label="New password" placeholder="New password (10+ characters)" autoComplete="new-password" minLength={10} required />
        <Input name="confirm" type="password" aria-label="Confirm new password" placeholder="Confirm new password" autoComplete="new-password" required />
        <Button type="submit">Change password</Button>
        {note && <p role="status" className="text-sm text-primary-light">{note}</p>}
      </form>
    </Card>
  );
}
