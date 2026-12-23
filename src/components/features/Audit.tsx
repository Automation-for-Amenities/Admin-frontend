import { useEffect, useState } from "react";
import * as admin from "@/lib/api/endpoints/admin";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

// The catalogue (D-15) defines actor as { type, user_id }; tolerate servers that send it differently.
function actorName(entry: admin.AuditEntry) {
  const e = entry as unknown as Record<string, unknown>;
  const a = e.actor as { user_id?: string; type?: string } | string | undefined;
  if (typeof a === "string") return a;
  return String(a?.user_id ?? a?.type ?? e.actor_id ?? e.user_id ?? "unknown");
}

export function Audit() {
  const [page, setPage] = useState(1);
  const [list, setList] = useState<admin.AuditEntry[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    admin
      .audit(page)
      .then((r) => setList(r.entries ?? []))
      .catch((e: Error) => setError(e.message));
  }, [page]);
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Audit log</h1>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <Card className="overflow-x-auto">
        <table className="w-full min-w-125 text-left text-sm">
          <thead className="text-primary-light">
            <tr>
              <th className="p-2">Time</th>
              <th>Actor</th>
              <th>Action</th>
              <th>Order</th>
            </tr>
          </thead>
          <tbody>
            {list.map((a, i) => (
              <tr key={a.log_id ?? i} className="border-t border-white/10">
                <td className="p-2">
                  {new Date(a.timestamp).toLocaleString()}
                </td>
                <td>{actorName(a)}</td>
                <td>{a.action?.replaceAll("_", " ") ?? "unknown"}</td>
                <td>{a.order_id ?? ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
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
            disabled={list.length < 50}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      </Card>
    </div>
  );
}
