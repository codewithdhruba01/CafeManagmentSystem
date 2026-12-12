"use client";

import { useEffect, useMemo, useState } from "react";
import { IndianRupee, ShoppingBag, Clock, Award, Calendar } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Order } from "@/lib/types";
import { getOrders, subscribeToSync } from "@/lib/db";

function toLocalDateStr(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function AdminDashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>("");

  useEffect(() => {
    setSelectedDate(toLocalDateStr(new Date()));
    setOrders(getOrders());
    return subscribeToSync((type) => {
      if (type === "orders" || type === "all") {
        setOrders(getOrders());
      }
    });
  }, []);

  const stats = useMemo(() => {
    const dayOrders = orders.filter((o) => toLocalDateStr(o.created_at) === selectedDate);
    const completedDayOrders = dayOrders.filter((o) => o.status === "completed");
    const revenue = completedDayOrders.reduce((sum, o) => sum + o.total_amount, 0);
    const activeCount = orders.filter(
      (o) => o.status === "pending" || o.status === "preparing"
    ).length;

    const itemCounts: Record<string, number> = {};
    for (const o of dayOrders) {
      if (o.status === "cancelled") continue;
      for (const item of o.items) {
        itemCounts[item.name] = (itemCounts[item.name] ?? 0) + item.qty;
      }
    }
    let topItem = "—";
    let topQty = 0;
    for (const [name, qty] of Object.entries(itemCounts)) {
      if (qty > topQty) {
        topQty = qty;
        topItem = `${name} (${qty})`;
      }
    }

    return {
      revenue,
      totalOrders: dayOrders.length,
      activeCount,
      topItem,
    };
  }, [orders, selectedDate]);

  const last7Days = useMemo(() => {
    if (!selectedDate) return [];
    const base = new Date(`${selectedDate}T00:00:00`);
    const days: { date: string; label: string; revenue: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(base);
      d.setDate(d.getDate() - i);
      const dateStr = toLocalDateStr(d);
      const label = d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric" });
      const rev = orders
        .filter((o) => o.status === "completed" && toLocalDateStr(o.created_at) === dateStr)
        .reduce((sum, o) => sum + o.total_amount, 0);
      days.push({ date: dateStr, label, revenue: rev });
    }
    return days;
  }, [orders]);

  const maxRev = Math.max(...last7Days.map((d) => d.revenue), 1);

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Revenue &amp; Analytics</h1>
            <p className="text-xs text-muted-foreground">
              Daily performance and live order metrics
            </p>
          </div>

          <label className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-foreground focus:outline-none"
            />
          </label>
        </div>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Daily Revenue</span>
              <IndianRupee className="h-4 w-4 text-accent" />
            </div>
            <p className="mt-2 text-2xl font-bold">₹{stats.revenue.toFixed(2)}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">Completed orders</p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Orders on Date</span>
              <ShoppingBag className="h-4 w-4 text-accent" />
            </div>
            <p className="mt-2 text-2xl font-bold">{stats.totalOrders}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">{selectedDate}</p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Active / Pending</span>
              <Clock className="h-4 w-4 text-amber-500" />
            </div>
            <p className="mt-2 text-2xl font-bold">{stats.activeCount}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">Live kitchen queue</p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-medium">Top Selling Item</span>
              <Award className="h-4 w-4 text-emerald-500" />
            </div>
            <p className="mt-2 truncate text-lg font-bold">{stats.topItem}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">By quantity</p>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
          <h2 className="text-sm font-semibold">Last 7 Days Revenue (₹)</h2>
          <div className="mt-6 flex h-52 items-end gap-3">
            {last7Days.map((day) => {
              const heightPct = Math.round((day.revenue / maxRev) * 100);
              return (
                <div key={day.date} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-[11px] font-medium text-muted-foreground">
                    ₹{Math.round(day.revenue)}
                  </span>
                  <div className="flex h-36 w-full items-end justify-center rounded-lg bg-surface-muted/60 p-1">
                    <div
                      className="w-full max-w-10 rounded-md bg-accent transition-all duration-300"
                      style={{ height: `${Math.max(heightPct, day.revenue > 0 ? 6 : 0)}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-muted-foreground">{day.label}</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
