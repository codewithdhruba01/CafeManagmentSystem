"use client";

import { useEffect, useState } from "react";
import { Check, Flame, XCircle, Clock } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Order, OrderStatus } from "@/lib/types";
import { getOrders, subscribeToSync, updateOrderStatus } from "@/lib/db";

const STATUS_FILTERS: ("all" | OrderStatus)[] = [
  "all",
  "pending",
  "preparing",
  "completed",
  "cancelled",
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");

  useEffect(() => {
    setOrders(getOrders());
    return subscribeToSync((type) => {
      if (type === "orders" || type === "all") {
        setOrders(getOrders());
      }
    });
  }, []);

  const handleStatus = (orderId: string, status: OrderStatus) => {
    setOrders(updateOrderStatus(orderId, status));
  };

  const filtered = orders.filter((o) => filter === "all" || o.status === filter);

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Live Order Queue</h1>
            <p className="text-xs text-muted-foreground">
              Orders update automatically in real time
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {STATUS_FILTERS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setFilter(s)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                  filter === s
                    ? "bg-accent text-accent-foreground"
                    : "border border-border bg-surface text-muted-foreground hover:bg-surface-muted"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface p-12 text-center">
            <p className="text-sm text-muted-foreground">No orders in this view.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filtered.map((order) => (
              <article
                key={order.id}
                className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-sm space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-base font-bold">{order.id}</span>
                        <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[11px] font-semibold">
                          {order.order_type === "dine-in"
                            ? `Table ${order.table_number}`
                            : "Takeaway"}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {order.customer_name} •{" "}
                        {new Date(order.created_at).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        • {order.payment_method}
                      </p>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                        order.status === "completed"
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          : order.status === "preparing"
                          ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                          : order.status === "cancelled"
                          ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                          : "bg-sky-500/15 text-sky-600 dark:text-sky-400"
                      }`}
                    >
                      {order.status === "pending" && <Clock className="h-3 w-3" />}
                      {order.status}
                    </span>
                  </div>

                  <ul className="space-y-1.5 border-y border-border py-3 text-sm">
                    {order.items.map((item, idx) => (
                      <li key={idx} className="flex justify-between gap-2">
                        <div>
                          <span className="font-medium">
                            {item.qty}× {item.name}
                          </span>
                          {item.note && (
                            <p className="text-xs text-amber-600 dark:text-amber-400">
                              Note: {item.note}
                            </p>
                          )}
                        </div>
                        <span className="text-muted-foreground">₹{item.price * item.qty}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-base font-bold">₹{order.total_amount.toFixed(2)}</span>

                  <div className="flex items-center gap-2">
                    {order.status === "pending" && (
                      <button
                        type="button"
                        onClick={() => handleStatus(order.id, "preparing")}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                      >
                        <Flame className="h-3.5 w-3.5" />
                        Accept &amp; Prepare
                      </button>
                    )}

                    {order.status === "preparing" && (
                      <button
                        type="button"
                        onClick={() => handleStatus(order.id, "completed")}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Mark Completed
                      </button>
                    )}

                    {(order.status === "pending" || order.status === "preparing") && (
                      <button
                        type="button"
                        onClick={() => handleStatus(order.id, "cancelled")}
                        className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-rose-500 hover:bg-rose-500/10"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
