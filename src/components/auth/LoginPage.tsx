import { useState, type FormEvent } from "react";
import { Crown } from "lucide-react";
import { useAuth } from "@/store/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function LoginPage() {
  const login = useAuth((s) => s.login);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      await login(String(f.get("id")).trim(), String(f.get("password")));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="grid min-h-screen place-items-center p-5">
      <Card className="w-full max-w-md p-9">
        <Crown className="mx-auto mb-4 size-10 text-primary-light" />
        <h1 className="mb-1 text-center text-2xl font-extrabold">
          Admin <span className="text-primary-light">Portal</span>
        </h1>
        <p className="mb-7 text-center text-sm text-muted-foreground">
          Automation for Amenities
        </p>
        <form onSubmit={submit} className="space-y-4">
          <Input
            name="id"
            aria-label="Phone or email"
            placeholder="Phone or email"
            autoComplete="username"
            required
          />
          <Input
            name="password"
            aria-label="Password"
            type="password"
            placeholder="Password"
            autoComplete="current-password"
            required
          />
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </Button>
        </form>
      </Card>
    </main>
  );
}
