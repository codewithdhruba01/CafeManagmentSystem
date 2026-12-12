"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CheckCircle2, Clock, Flame, XCircle, ArrowLeft, Coffee } from "lucide-react";
import { Order, OrderStatus } from "@/lib/types";
import { getOrderById, subscribeToSync } from "@/lib/db";
import { ThemeToggle } from "@/components/ThemeToggle";

const STEPS: { key: OrderStatus; label: string; desc: string }[] = [
  { key: "pending", label: "Order Received", desc: "Waiting for kitchen confirmation" },
  { key: "preparing", label: "Preparing", desc: "Barista & kitchen are crafting your order" },
  { key: "completed", label: "Ready / Completed", desc: "Enjoy your food & coffee!" },
];

function OrderTrackerContent() {
  const params = useParams<{ id: string }>();
  const orderId = params.id;
  const [order, setOrder] = useState<Order | undefined>(undefined);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setOrder(getOrderById(orderId));
    setLoaded(true);
    return subscribeToSync((type) => {
      if (type === "orders" || type === "all") {
        setOrder(getOrderById(orderId));
      }
    });
  }, [orderId]);

  if (!loaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading order...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4 text-center">
        <Coffee className="h-12 w-12 text-muted-foreground/50" />
        <h1 className="text-xl font-bold">Order Not Found</h1>
        <p className="text-sm text-muted-foreground">
          We couldn&apos;t find order <span className="font-mono">{orderId}</span>.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Menu
        </Link>
      </div>
    );
  }

  const currentStepIdx =
    order.status === "pending" ? 0 : order.status === "preparing" ? 1 : 2;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Menu
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 space-y-6">
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Live Order Status
              </p>
              <h1 className="mt-1 text-2xl font-bold font-mono">{order.id}</h1>
              <p className="mt-1 text-xs text-muted-foreground">
                {order.customer_name} •{" "}
                {order.order_type === "dine-in"
                  ? `Dine-in (Table ${order.table_number})`
                  : "Takeaway"}{" "}
                • {order.payment_method}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                order.status === "completed"
                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                  : order.status === "preparing"
                  ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                  : order.status === "cancelled"
                  ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                  : "bg-sky-500/15 text-sky-600 dark:text-sky-400"
              }`}
            >
              {order.status}
            </span>
          </div>

          {order.status === "cancelled" ? (
            <div className="flex items-center gap-3 rounded-xl bg-rose-500/10 p-4 text-rose-600 dark:text-rose-400">
              <XCircle className="h-6 w-6 shrink-0" />
              <div>
                <p className="text-sm font-semibold">Order Cancelled</p>
                <p className="text-xs opacity-90">
                  Please check with the counter staff if you need assistance.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {STEPS.map((step, idx) => {
                const done = idx <= currentStepIdx;
                const active = idx === currentStepIdx;
                return (
                  <div key={step.key} className="flex items-start gap-3.5">
                    <div
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
                        done
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border bg-surface-muted text-muted-foreground"
                      }`}
                    >
                      {idx === 0 && <Clock className="h-4 w-4" />}
                      {idx === 1 && <Flame className="h-4 w-4" />}
                      {idx === 2 && <CheckCircle2 className="h-4 w-4" />}
                    </div>
                    <div>
                      <p
                        className={`text-sm font-semibold ${
                          active ? "text-accent" : done ? "text-foreground" : "text-muted-foreground"
                        }`}
                      >
                        {step.label}
                      </p>
                      <p className="text-xs text-muted-foreground">{step.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="border-t border-border pt-4 space-y-2.5">
            <h2 className="text-sm font-semibold">Order Summary</h2>
            <ul className="space-y-2">
              {order.items.map((item, idx) => (
                <li key={idx} className="flex justify-between text-sm">
                  <div>
                    <span className="font-medium">
                      {item.qty}× {item.name}
                    </span>
                    {item.note && (
                      <p className="text-xs text-muted-foreground">Note: {item.note}</p>
                    )}
                  </div>
                  <span className="font-medium">₹{item.price * item.qty}</span>
                </li>
              ))}
            </ul>
            <div className="border-t border-border pt-2.5 space-y-1 text-xs text-muted-foreground">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{order.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>GST (5%)</span>
                <span>₹{order.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-1 text-sm font-bold text-foreground">
                <span>Total Paid</span>
                <span>₹{order.total_amount.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function OrderTrackerPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-sm text-muted-foreground">Loading order...</p>
        </div>
      }
    >
      <OrderTrackerContent />
    </Suspense>
  );
}
