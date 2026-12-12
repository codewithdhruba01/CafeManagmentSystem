"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Coffee,
  LayoutDashboard,
  ClipboardList,
  UtensilsCrossed,
  LogOut,
  ExternalLink,
  Bell,
  ChevronDown,
  Menu,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getOrders, subscribeToSync } from "@/lib/db";

const NAV_ITEMS = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList },
  { href: "/admin/menu", label: "Menus", icon: UtensilsCrossed },
];

export function AdminShell({
  children,
  title = "Dashboard",
  subtitle = "Welcome back!",
  headerRight,
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  headerRight?: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const isAuth = localStorage.getItem("cafe_admin_auth") === "true";
    if (!isAuth) {
      router.replace("/admin/login");
      return;
    }
    setAuthorized(true);

    const refreshPending = () => {
      const orders = getOrders();
      setPendingCount(
        orders.filter((o) => o.status === "pending" || o.status === "preparing").length
      );
    };

    refreshPending();
    return subscribeToSync((type) => {
      if (type === "orders" || type === "all") refreshPending();
    });
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("cafe_admin_auth");
    router.push("/admin/login");
  };

  if (!authorized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Checking authorization...</p>
      </div>
    );
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-5">
        <Link href="/admin/dashboard" className="flex items-center gap-2.5 px-1">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f25c2a] text-white shadow-sm">
            <Coffee className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold tracking-tight">Brew &amp; Bite</span>
        </Link>

        <div>
          <p className="mb-1.5 px-1 text-[11px] font-medium text-muted-foreground">
            Store
          </p>
          <div className="flex items-center justify-between rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold">
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <Coffee className="h-3 w-3" />
              </span>
              <span>Main Cafe</span>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
        </div>

        <div>
          <p className="mb-2 px-1 text-[11px] font-medium text-muted-foreground">
            Menu
          </p>
          <nav className="space-y-1">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                    active
                      ? "bg-[#f25c2a] text-white shadow-sm"
                      : "text-muted-foreground hover:bg-surface-muted hover:text-foreground"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    {label}
                  </span>
                  {href === "/admin/orders" && pendingCount > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-[#f25c2a]/15 text-[#f25c2a]"
                      }`}
                    >
                      {pendingCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div>
          <p className="mb-2 px-1 text-[11px] font-medium text-muted-foreground">
            Others
          </p>
          <div className="space-y-1">
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-muted-foreground transition hover:bg-surface-muted hover:text-foreground"
            >
              <ExternalLink className="h-4 w-4" />
              Customer Menu
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-rose-500 transition hover:bg-rose-500/10"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-2.5 rounded-2xl border border-border bg-background p-2.5">
        <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f25c2a]/15 text-xs font-bold text-[#f25c2a]">
          CA
          <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-surface bg-emerald-500" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-bold">Cafe Admin</p>
          <p className="truncate text-[11px] text-muted-foreground">admin@cafe.com</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background p-2 sm:p-4">
      <div className="mx-auto flex max-w-[1400px] gap-4">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-60 shrink-0 rounded-3xl border border-border bg-surface shadow-xs sticky top-4 h-[calc(100vh-2rem)]">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer Sidebar */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside className="relative z-10 w-64 bg-surface border-r border-border h-full shadow-2xl">
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setMobileMenuOpen(false)}
                className="absolute right-3 top-4 rounded-lg p-1.5 text-muted-foreground hover:bg-surface-muted"
              >
                <X className="h-4 w-4" />
              </button>
              {sidebarContent}
            </aside>
          </div>
        )}

        {/* Main Content */}
        <div className="min-w-0 flex-1 space-y-5">
          <header className="flex flex-wrap items-center justify-between gap-3 px-1 pt-1">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Open navigation"
                onClick={() => setMobileMenuOpen(true)}
                className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-foreground"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight">{title}</h1>
                <p className="text-xs text-muted-foreground">{subtitle}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {headerRight}
              <Link
                href="/admin/orders"
                aria-label="Live Orders"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-foreground transition hover:bg-surface-muted"
              >
                <Bell className="h-4 w-4" />
                {pendingCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#f25c2a] px-1 text-[10px] font-bold text-white">
                    {pendingCount}
                  </span>
                )}
              </Link>
              <ThemeToggle />
            </div>
          </header>

          <main>{children}</main>
        </div>
      </div>
    </div>
  );
}
