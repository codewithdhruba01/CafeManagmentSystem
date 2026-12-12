"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Calendar,
  Clock,
  Flame,
  IndianRupee,
  Receipt,
  Users,
  TrendingUp,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { MenuItem, Order } from "@/lib/types";
import { getMenuItems, getOrders, subscribeToSync } from "@/lib/db";

function toLocalDateStr(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function AdminDashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  useEffect(() => {
    setSelectedDate(toLocalDateStr(new Date()));
    setOrders(getOrders());
    setMenuItems(getMenuItems());
    return subscribeToSync((type) => {
      if (type === "orders" || type === "all") setOrders(getOrders());
      if (type === "menu" || type === "all") setMenuItems(getMenuItems());
    });
  }, []);

  const kpis = useMemo(() => {
    const pendingOrders = orders.filter((o) => o.status === "pending").length;
    const preparingOrders = orders.filter((o) => o.status === "preparing").length;

    const dayOrders = selectedDate
      ? orders.filter((o) => toLocalDateStr(o.created_at) === selectedDate)
      : [];
    const completedDayOrders = dayOrders.filter((o) => o.status === "completed");
    const dayRevenue = completedDayOrders.reduce((sum, o) => sum + o.total_amount, 0);

    const nonCancelledTotal = orders.filter((o) => o.status !== "cancelled").length;
    const completedAll = orders.filter((o) => o.status === "completed").length;
    const clearedPct =
      nonCancelledTotal > 0 ? Math.round((completedAll / nonCancelledTotal) * 100) : 0;

    const dayNonCancelled = dayOrders.filter((o) => o.status !== "cancelled").length;
    const dayCompletedPct =
      dayNonCancelled > 0
        ? Math.round((completedDayOrders.length / dayNonCancelled) * 100)
        : 0;

    return {
      pendingOrders,
      preparingOrders,
      dayRevenue,
      clearedPct,
      dayCompletedPct,
    };
  }, [orders, selectedDate]);

  const last7Days = useMemo(() => {
    if (!selectedDate) return [];
    const base = new Date(`${selectedDate}T00:00:00`);
    const days: {
      date: string;
      label: string;
      revenue: number;
      orderCount: number;
    }[] = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(base);
      d.setDate(d.getDate() - i);
      const dateStr = toLocalDateStr(d);
      const label = d.toLocaleDateString("en-IN", { weekday: "short" });
      const dayCompleted = orders.filter(
        (o) => o.status === "completed" && toLocalDateStr(o.created_at) === dateStr
      );
      const rev = dayCompleted.reduce((sum, o) => sum + o.total_amount, 0);
      days.push({
        date: dateStr,
        label,
        revenue: rev,
        orderCount: dayCompleted.length,
      });
    }
    return days;
  }, [orders, selectedDate]);

  const maxRev = Math.max(...last7Days.map((d) => d.revenue), 500);
  const yTicks = [maxRev, Math.round(maxRev * 0.75), Math.round(maxRev * 0.5), Math.round(maxRev * 0.25), 0];

  const businessData = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== "cancelled");
    const uniqueCustomers = new Set(
      validOrders.map((o) => o.customer_name.trim().toLowerCase())
    ).size;
    const completed = orders.filter((o) => o.status === "completed");
    const totalRev = completed.reduce((s, o) => s + o.total_amount, 0);
    const avgOrderValue = completed.length > 0 ? totalRev / completed.length : 0;

    return {
      uniqueCustomers,
      totalOrders: validOrders.length,
      avgOrderValue,
    };
  }, [orders]);

  const topDishes = useMemo(() => {
    const counts: Record<string, { name: string; qty: number; image: string }> = {};
    for (const o of orders) {
      if (o.status === "cancelled") continue;
      for (const item of o.items) {
        if (!counts[item.name]) {
          const matched = menuItems.find(
            (m) => m.id === item.item_id || m.name === item.name
          );
          counts[item.name] = {
            name: item.name,
            qty: 0,
            image:
              matched?.image_url ??
              "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=200&q=80",
          };
        }
        counts[item.name].qty += item.qty;
      }
    }
    return Object.values(counts)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);
  }, [orders, menuItems]);

  const recentOrders = useMemo(() => {
    return [...orders]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 4);
  }, [orders]);

  const getOrderThumb = (order: Order) => {
    const first = order.items[0];
    const matched = first
      ? menuItems.find((m) => m.id === first.item_id || m.name === first.name)
      : undefined;
    return (
      matched?.image_url ??
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=200&q=80"
    );
  };

  return (
    <AdminShell title="Dashboard" subtitle="Welcome back!">
      <div className="space-y-5">
        {/* Row 1: 3 Top KPI Cards */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-3xl border border-border bg-surface p-5 shadow-xs flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                <Clock className="h-4 w-4 text-[#f25c2a]" />
                <span>Pending Orders</span>
              </div>
              <Link
                href="/admin/orders"
                aria-label="View pending orders"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-border text-muted-foreground transition hover:bg-surface-muted hover:text-foreground"
              >
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl font-bold tracking-tight">{kpis.pendingOrders}</span>
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                {kpis.clearedPct}%{" "}
                <span className="font-normal text-muted-foreground">Cleared</span>
              </span>
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-surface p-5 shadow-xs flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                <Flame className="h-4 w-4 text-amber-500" />
                <span>Orders in Progress</span>
              </div>
              <Link
                href="/admin/orders"
                aria-label="View orders in progress"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-border text-muted-foreground transition hover:bg-surface-muted hover:text-foreground"
              >
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl font-bold tracking-tight">{kpis.preparingOrders}</span>
              <span className="text-xs text-muted-foreground">In kitchen now</span>
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-surface p-5 shadow-xs flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                <IndianRupee className="h-4 w-4 text-emerald-500" />
                <span>Daily Revenue</span>
              </div>
              <Link
                href="/admin/orders"
                aria-label="View completed orders"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-border text-muted-foreground transition hover:bg-surface-muted hover:text-foreground"
              >
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl font-bold tracking-tight">
                ₹{kpis.dayRevenue.toFixed(0)}
              </span>
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                {kpis.dayCompletedPct}%{" "}
                <span className="font-normal text-muted-foreground">Completed</span>
              </span>
            </div>
          </div>
        </section>

        {/* Row 2: Total Revenue Chart + Business Data */}
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left: Sales Overview Bar Chart */}
          <div className="lg:col-span-8 rounded-3xl border border-border bg-surface p-5 sm:p-6 shadow-xs flex flex-col justify-between">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold">Total Revenue</h2>
                <p className="text-xs text-muted-foreground">Sales Overview (Last 7 Days)</p>
              </div>

              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-2.5 py-1.5 text-xs font-medium">
                  <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="bg-transparent text-xs text-foreground focus:outline-none"
                  />
                </label>
                <Link
                  href="/admin/orders"
                  aria-label="Open orders"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted-foreground transition hover:bg-surface-muted hover:text-foreground"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              {/* Y-Axis */}
              <div className="flex h-52 flex-col justify-between pb-6 text-[11px] font-medium text-muted-foreground">
                {yTicks.map((val, idx) => (
                  <span key={idx}>
                    {val >= 1000 ? `₹${(val / 1000).toFixed(1)}k` : `₹${val}`}
                  </span>
                ))}
              </div>

              {/* Bars */}
              <div className="grid flex-1 grid-cols-7 items-end gap-2 sm:gap-3">
                {last7Days.map((day) => {
                  const isHighlighted =
                    hoveredDay === day.date ||
                    (!hoveredDay && day.date === selectedDate);
                  const pct = Math.round((day.revenue / maxRev) * 100);

                  return (
                    <div
                      key={day.date}
                      onMouseEnter={() => setHoveredDay(day.date)}
                      onMouseLeave={() => setHoveredDay(null)}
                      onClick={() => setSelectedDate(day.date)}
                      className="group relative flex h-52 cursor-pointer flex-col items-center justify-end gap-2"
                    >
                      {isHighlighted && (
                        <div className="absolute -top-2 z-10 whitespace-nowrap rounded-xl bg-stone-900 px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-lg dark:bg-stone-100 dark:text-stone-900">
                          <div>₹{day.revenue.toFixed(0)}</div>
                          <div className="text-[10px] opacity-80">
                            {day.orderCount} {day.orderCount === 1 ? "order" : "orders"}
                          </div>
                        </div>
                      )}

                      <div className="flex h-40 w-full items-end justify-center">
                        <div
                          className={`w-full max-w-12 rounded-2xl transition-all duration-300 ${
                            isHighlighted ? "bg-stripes-accent shadow-md" : "bg-stripes-muted"
                          }`}
                          style={{
                            height: `${Math.max(pct, day.revenue > 0 ? 14 : 8)}%`,
                          }}
                        />
                      </div>

                      <span
                        className={`text-xs font-medium ${
                          isHighlighted
                            ? "font-bold text-[#f25c2a]"
                            : "text-muted-foreground"
                        }`}
                      >
                        {day.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Business Data */}
          <div className="lg:col-span-4 rounded-3xl border border-border bg-surface p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Business Data</h2>
              <span className="rounded-xl border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                All Time
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-2xl bg-indigo-500/10 p-4">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Number of Customers
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <Users className="h-4 w-4 text-indigo-500" />
                    <span className="text-xl font-bold">
                      {businessData.uniqueCustomers}
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-amber-500/10 p-4">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Total Orders</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <Receipt className="h-4 w-4 text-amber-500" />
                    <span className="text-xl font-bold">{businessData.totalOrders}</span>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-emerald-500/10 p-4">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Average Order Value
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-emerald-500" />
                    <span className="text-xl font-bold">
                      ₹{businessData.avgOrderValue.toFixed(2)}
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </div>
          </div>
        </section>

        {/* Row 3: Recent Activity + Top Dishes */}
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Recent Activity */}
          <div className="rounded-3xl border border-border bg-surface p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Recent Activity</h2>
              <Link
                href="/admin/orders"
                aria-label="View all recent orders"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-border text-muted-foreground transition hover:bg-surface-muted hover:text-foreground"
              >
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-border/70">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={getOrderThumb(order)}
                      alt={order.customer_name}
                      className="h-11 w-11 shrink-0 rounded-full object-cover bg-surface-muted"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {order.customer_name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        ₹{order.total_amount.toFixed(0)} •{" "}
                        <span className="font-mono">{order.id}</span> •{" "}
                        {order.order_type === "dine-in"
                          ? `Table ${order.table_number}`
                          : "Takeaway"}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold capitalize ${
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
              ))}
            </div>
          </div>

          {/* Top Dishes */}
          <div className="rounded-3xl border border-border bg-surface p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Top Dishes</h2>
              <Link
                href="/admin/menu"
                className="rounded-xl border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground hover:text-foreground"
              >
                Manage Menu
              </Link>
            </div>

            <div className="divide-y divide-border/70">
              {topDishes.map((dish) => (
                <div
                  key={dish.name}
                  className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={dish.image}
                      alt={dish.name}
                      className="h-10 w-14 shrink-0 rounded-xl object-cover bg-surface-muted"
                    />
                    <p className="truncate text-sm font-semibold">{dish.name}</p>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className="text-base font-bold">{dish.qty}</span>{" "}
                    <span className="text-xs font-medium text-[#f25c2a]">Orders</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
