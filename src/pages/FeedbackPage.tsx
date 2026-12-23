import { useEffect, useState } from "react";
import * as admin from "@/lib/api/endpoints/admin";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function FeedbackPage() {
  const [page, setPage] = useState(1);
  const [list, setList] = useState<admin.Feedback[]>([]);
  const [error, setError] = useState("");
  useEffect(() => { admin.feedback(page).then((r) => setList(r.entries)).catch((e: Error) => setError(e.message)); }, [page]);
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Feedback</h1>
      {error && <p role="alert" className="text-destructive">{error}</p>}
      {!list.length && !error && <p className="text-muted-foreground">No feedback on this page.</p>}
      {list.map((f) => <Card key={f.feedback_id}><p className="whitespace-pre-wrap break-words">{f.message}</p>
        <p className="mt-2 text-sm text-muted-foreground">{f.rating ? `${f.rating} of 5, ` : ""}{new Date(f.created_at).toLocaleString()}</p></Card>)}
      <div className="flex gap-2">
        <Button variant="outline" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
        <Button variant="outline" disabled={list.length < 20} onClick={() => setPage(page + 1)}>Next</Button>
      </div>
    </div>
  );
}
