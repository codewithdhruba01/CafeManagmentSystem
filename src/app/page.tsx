"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Coffee, Search, ShoppingBag, ShieldCheck } from "lucide-react";
import { Category, MenuItem } from "@/lib/types";
import { getMenuItems, subscribeToSync } from "@/lib/db";
import { useCart } from "@/context/CartContext";
import { MenuCard } from "@/components/customer/MenuCard";
import { CartDrawer } from "@/components/customer/CartDrawer";
import { ThemeToggle } from "@/components/ThemeToggle";

const CATEGORIES: ("All" | Category)[] = ["All", "Coffee", "Snacks", "Desserts", "Combos"];

export default function CustomerMenuPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [category, setCategory] = useState<"All" | Category>("All");
  const [dietFilter, setDietFilter] = useState<"all" | "veg" | "non-veg">("all");
  const [search, setSearch] = useState("");
  const [cartOpen, setCartOpen] = useState(false);

  const { totalCount, subtotal } = useCart();

  useEffect(() => {
    setMenuItems(getMenuItems());
    return subscribeToSync((type) => {
      if (type === "menu" || type === "all") {
        setMenuItems(getMenuItems());
      }
    });
  }, []);

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (dietFilter === "veg" && !item.is_veg) return false;
      if (dietFilter === "non-veg" && item.is_veg) return false;
      if (search.trim() && !item.name.toLowerCase().includes(search.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [menuItems, category, dietFilter, search]);

  return (
    <div className="min-h-screen flex flex-col pb-24">
      <header className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <Coffee className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">Brew &amp; Bite</h1>
              <p className="text-xs text-muted-foreground">Freshly brewed, made to order</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium text-muted-foreground transition hover:bg-surface-muted hover:text-foreground"
            >
              <ShieldCheck className="h-4 w-4" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-2 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-accent-foreground transition hover:opacity-90"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Cart</span>
              {totalCount > 0 && (
                <span className="rounded-full bg-surface px-1.5 py-0.5 text-[11px] font-bold text-foreground">
                  {totalCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 space-y-6">
        <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search coffee, snacks, desserts..."
              className="w-full rounded-xl border border-border bg-surface py-2.5 pl-9 pr-4 text-sm focus:ring-1 focus:ring-accent focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            {(["all", "veg", "non-veg"] as const).map((diet) => (
              <button
                key={diet}
                type="button"
                onClick={() => setDietFilter(diet)}
                className={`rounded-lg border px-3 py-2 text-xs font-semibold capitalize transition ${
                  dietFilter === diet
                    ? "border-accent bg-accent/15 text-accent"
                    : "border-border bg-surface text-muted-foreground hover:bg-surface-muted"
                }`}
              >
                {diet === "all" ? "All" : diet === "veg" ? "Veg" : "Non-Veg"}
              </button>
            ))}
          </div>
        </section>

        <nav aria-label="Menu Categories" className="flex gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? "bg-accent text-accent-foreground"
                  : "border border-border bg-surface text-muted-foreground hover:bg-surface-muted"
              }`}
            >
              {cat}
            </button>
          ))}
        </nav>

        {filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface p-12 text-center">
            <p className="text-sm font-medium text-muted-foreground">
              No menu items match your filters.
            </p>
          </div>
        ) : (
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <MenuCard key={item.id} item={item} />
            ))}
          </section>
        )}
      </main>

      {totalCount > 0 && (
        <div className="fixed bottom-4 left-1/2 z-20 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="flex w-full items-center justify-between rounded-2xl bg-accent px-5 py-3.5 text-accent-foreground shadow-xl transition hover:opacity-95"
          >
            <div className="flex items-center gap-2.5 text-sm font-semibold">
              <ShoppingBag className="h-4 w-4" />
              <span>
                {totalCount} {totalCount === 1 ? "item" : "items"} • ₹{subtotal}
              </span>
            </div>
            <span className="text-xs font-bold uppercase tracking-wider">
              View Cart →
            </span>
          </button>
        </div>
      )}

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}
