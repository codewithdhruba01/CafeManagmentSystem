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

  const handleNavCategory = (cat: "All" | Category) => {
    setCategory(cat);
    document.getElementById("menu-list")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col pb-24">
      {/* Top Navbar: Circle Logo | Center Links | Cart & Theme Toggle */}
      <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-foreground">
              <Coffee className="h-5 w-5" />
            </div>
            <span className="text-base font-bold tracking-tight">Brew &amp; Bite</span>
          </Link>

          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-6 text-xs font-semibold text-muted-foreground"
          >
            <button
              type="button"
              onClick={() => handleNavCategory("All")}
              className="transition hover:text-foreground"
            >
              Menu
            </button>
            <button
              type="button"
              onClick={() => handleNavCategory("Coffee")}
              className="transition hover:text-foreground"
            >
              Coffee
            </button>
            <button
              type="button"
              onClick={() => handleNavCategory("Snacks")}
              className="transition hover:text-foreground"
            >
              Snacks
            </button>
            <Link href="/admin/login" className="inline-flex items-center gap-1 transition hover:text-foreground">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/admin/login"
              aria-label="Admin Login"
              className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-foreground"
            >
              <ShieldCheck className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Open Cart"
              className="relative inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-semibold text-foreground transition hover:bg-surface-muted"
            >
              <ShoppingBag className="h-4 w-4" />
              {totalCount > 0 && (
                <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold text-accent-foreground">
                  {totalCount}
                </span>
              )}
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 space-y-8">
        {/* Banner Image */}
        <section className="relative h-48 sm:h-64 w-full overflow-hidden rounded-3xl border border-border bg-surface-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1400&q=80"
            alt="Brew & Bite Cafe Banner"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/35 to-transparent" />
          <div className="absolute inset-0 flex flex-col items-center justify-end p-6 text-center text-white">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Brew &amp; Bite Cafe
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-white/80">
              Freshly brewed coffee &amp; artisan bites, made to order
            </p>
          </div>
        </section>

        {/* Menu List Heading + Category Pills */}
        <section id="menu-list" className="space-y-5">
          <div className="text-center space-y-3">
            <h2 className="text-xl font-bold tracking-tight">Menu List</h2>

            <nav
              aria-label="Menu Categories"
              className="flex flex-wrap items-center justify-center gap-2"
            >
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    category === cat
                      ? "bg-accent text-accent-foreground"
                      : "border border-border bg-surface text-muted-foreground hover:bg-surface-muted hover:text-foreground"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </nav>
          </div>

          {/* Search & Veg/Non-Veg Filter Row */}
          <div className="mx-auto flex max-w-3xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search coffee, snacks, desserts..."
                className="w-full rounded-xl border border-border bg-surface py-2 pl-9 pr-4 text-sm focus:ring-1 focus:ring-accent focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-center gap-1.5">
              {(["all", "veg", "non-veg"] as const).map((diet) => (
                <button
                  key={diet}
                  type="button"
                  onClick={() => setDietFilter(diet)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold capitalize transition ${
                    dietFilter === diet
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-border bg-surface text-muted-foreground hover:bg-surface-muted"
                  }`}
                >
                  {diet === "all" ? "All" : diet === "veg" ? "Veg" : "Non-Veg"}
                </button>
              ))}
            </div>
          </div>

          {/* Horizontal List of Menu Items */}
          {filteredItems.length === 0 ? (
            <div className="mx-auto max-w-3xl rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
              <p className="text-sm font-medium text-muted-foreground">
                No menu items match your filters.
              </p>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-3">
              {filteredItems.map((item) => (
                <MenuCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </section>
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
