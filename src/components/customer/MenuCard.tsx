"use client";

import { Plus, Minus, ShoppingCart } from "lucide-react";
import { MenuItem } from "@/lib/types";
import { useCart } from "@/context/CartContext";

interface MenuCardProps {
  item: MenuItem;
}

export function MenuCard({ item }: MenuCardProps) {
  const { items, addItem, updateQty } = useCart();
  const cartEntry = items.find((i) => i.menuItem.id === item.id);
  const qty = cartEntry?.qty ?? 0;

  return (
    <article className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-3.5 sm:p-4 transition hover:bg-surface-muted/40">
      {/* Left: Square Image + Item Info */}
      <div className="flex items-center gap-3.5 sm:gap-4 min-w-0 flex-1">
        <div className="relative h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-2xl border border-border bg-surface-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.image_url}
            alt={item.name}
            className={`h-full w-full object-cover ${
              !item.is_available ? "grayscale opacity-50" : ""
            }`}
            loading="lazy"
          />
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm sm:text-base font-semibold text-foreground">
              {item.name}
            </h3>
            <span className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
              {item.is_veg ? "Veg" : "Non-Veg"}
            </span>
            {!item.is_available && (
              <span className="rounded-full border border-border bg-surface-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                Out of Stock
              </span>
            )}
          </div>

          <p className="line-clamp-1 sm:line-clamp-2 text-xs text-muted-foreground">
            {item.description}
          </p>

          <p className="pt-0.5 text-sm sm:text-base font-bold text-foreground">
            ₹{item.price}
          </p>
        </div>
      </div>

      {/* Right: Cart Button */}
      <div className="shrink-0">
        {qty === 0 ? (
          <button
            type="button"
            disabled={!item.is_available}
            onClick={() => addItem(item)}
            aria-label={`Add ${item.name} to cart`}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-accent px-3.5 text-xs font-semibold text-accent-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="hidden sm:inline">Add</span>
          </button>
        ) : (
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-muted p-1">
            <button
              type="button"
              aria-label={`Decrease quantity of ${item.name}`}
              onClick={() => updateQty(item.id, -1)}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface text-foreground transition hover:bg-border"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-5 text-center text-xs font-bold">{qty}</span>
            <button
              type="button"
              aria-label={`Increase quantity of ${item.name}`}
              onClick={() => updateQty(item.id, 1)}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface text-foreground transition hover:bg-border"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
