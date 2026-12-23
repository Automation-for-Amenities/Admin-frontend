import { useCallback, useEffect, useState, type FormEvent } from "react";
import * as admin from "@/lib/api/endpoints/admin";
import type { Role } from "@/lib/api/types";
import { useAuth } from "@/store/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const select = "rounded-lg border border-border bg-background p-2 text-sm";

export function Users() {
  const myId = useAuth((s) => s.user?.user_id);
  const [list, setList] = useState<admin.Account[]>([]);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [note, setNote] = useState("");

  const load = useCallback(
    async () => setList((await admin.users(q, page)).users),
    [q, page],
  );
  useEffect(() => {
    load().catch((e: Error) => setNote(e.message));
  }, [load]);

  async function run(action: () => Promise<unknown>) {
    setNote("");
    try {
      await action();
      await load();
    } catch (e) {
      setNote((e as Error).message);
    }
  }
  function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    void run(async () => {
      await admin.createUser(Object.fromEntries(new FormData(form)));
      form.reset();
      setNote("Account created.");
    });
  }
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Users</h1>
      <Card>
        <form onSubmit={create} className="grid gap-2 sm:grid-cols-2">
          <Input
            name="full_name"
            placeholder="Full name"
            aria-label="Full name"
            required
          />
          <Input name="phone" placeholder="Phone" aria-label="Phone" required />
          <Input
            name="email"
            type="email"
            placeholder="Email"
            aria-label="Email"
            required
          />
          <Input
            name="temporary_password"
            type="password"
            placeholder="Temporary password (10+ characters)"
            aria-label="Temporary password"
            minLength={10}
            autoComplete="new-password"
            required
          />
          <select name="role" aria-label="Role" className={select}>
            <option value="operator">Operator</option>
            <option value="administrator">Administrator</option>
          </select>
          <Button type="submit">Create account</Button>
        </form>
      </Card>
      <Input
        aria-label="Search users"
        placeholder="Search by name, phone or email"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setPage(1);
        }}
      />
      {note && (
        <p role="status" className="break-all text-sm text-primary-light">
          {note}
        </p>
      )}
      <Card>
        {list.map((u) => (
          <div
            key={u.user_id}
            className="flex flex-wrap items-center gap-2 border-b border-white/10 py-3 text-sm"
          >
            <div className="flex-1">
              <p className="font-semibold">{u.full_name}</p>
              <p className="text-muted-foreground">
                {u.phone}, {u.is_active ? "active" : "disabled"}
              </p>
            </div>
            <select
              aria-label={`Role of ${u.full_name}`}
              className={select}
              value={u.role}
              disabled={u.user_id === myId}
              onChange={(e) =>
                confirm(`Change the role of ${u.full_name}?`) &&
                run(() =>
                  admin.updateUser(u.user_id, { role: e.target.value as Role }),
                )
              }
            >
              <option value="account_holder">Account holder</option>
              <option value="operator">Operator</option>
              <option value="administrator">Administrator</option>
            </select>
            <Button
              variant="outline"
              disabled={u.user_id === myId}
              onClick={() =>
                run(() =>
                  admin.updateUser(u.user_id, { is_active: !u.is_active }),
                )
              }
            >
              {u.is_active ? "Disable" : "Enable"}
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                confirm(`Reset the password for ${u.full_name}?`) &&
                run(async () => {
                  const r = await admin.resetPassword(u.user_id);
                  setNote(
                    `Temporary password for ${u.full_name}, shown once: ${r.temporary_password}`,
                  );
                })
              }
            >
              Reset password
            </Button>
          </div>
        ))}
        <div className="mt-3 flex gap-2">
          <Button
            variant="outline"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            disabled={list.length < 20}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      </Card>
    </div>
  );
}
