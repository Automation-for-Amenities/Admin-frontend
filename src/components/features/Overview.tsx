import { useEffect, useState } from "react";
import * as admin from "@/lib/api/endpoints/admin";
import { Card } from "@/components/ui/card";

export function Overview() {
  const [data, setData] = useState<[admin.Summary, admin.Health] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    Promise.all([admin.summary(today, today), admin.health()])
      .then(setData)
      .catch((e: Error) => setError(e.message));
  }, []);
  if (!data) return <p role="status">{error || "Loading…"}</p>;
  const [s, h] = data;
  const stats = {
    "Orders today": s.orders_total,
    "Files today": s.files_total,
    "Revenue today (INR)": s.revenue_total,
    "Pages printed": s.pages_printed,
    System: h.status,
    Database: h.database.status,
    "Storage used": `${h.storage.percent_used}%`,
    "Deletion scheduler": h.deletion_scheduler.status,
    "Overdue deletions": h.deletion_scheduler.overdue_expired_orders,
  };
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        {Object.entries(stats).map(([k, v]) => (
          <Card key={k}>
            <p className="text-sm text-muted-foreground">{k}</p>
            <p className="text-2xl font-extrabold">{v}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
