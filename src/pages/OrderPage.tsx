import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import * as staff from "@/lib/api/endpoints/staff";
import type { Order } from "@/lib/api/types";
import { AdminOrderActions } from "@/components/features/AdminOrderActions";
import { useAuth } from "@/store/auth";
import { OrderDetail } from "@/components/features/OrderDetail";

export default function OrderPage() {
  const { orderId = "" } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const isAdmin = useAuth((s) => s.user?.role === "administrator");
  const load = useCallback(async () => setOrder((await staff.getOrder(orderId)).order), [orderId]);
  useEffect(() => {
    setOrder(null); setError("");
    load().catch((e: Error) => setError(e.message));
  }, [load]);
  return (
    <div className="space-y-5">
      <Link to="/orders" className="text-primary-light underline">Back to orders</Link>
      {error && <p role="alert" className="text-destructive">{error}</p>}
      {!order && !error && <p role="status">Loading…</p>}
      {order && <OrderDetail key={order.order_id} order={order} reload={load} />}
      {order && isAdmin && <AdminOrderActions key={`admin-${order.order_id}`} orderId={order.order_id} reload={load} />}
    </div>
  );
}
