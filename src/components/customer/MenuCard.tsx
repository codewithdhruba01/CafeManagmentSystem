"use client";

import { Plus, Minus } from "lucide-react";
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
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition hover:shadow-md">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.image_url}
          alt={item.name}
          className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${
            !item.is_available ? "grayscale opacity-60" : ""
          }`}
          loading="lazy"
        />
        <span
          className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium backdrop-blur-md ${
            item.is_veg
              ? "bg-emerald-950/75 text-emerald-200"
              : "bg-rose-950/75 text-rose-200"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              item.is_veg ? "bg-emerald-400" : "bg-rose-400"
            }`}
          />
          {item.is_veg ? "Veg" : "Non-Veg"}
        </span>
        {!item.is_available && (
          <span className="absolute right-3 top-3 rounded-full bg-stone-900/85 px-2.5 py-1 text-xs font-semibold text-stone-100">
            Out of Stock
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-foreground leading-snug">{item.name}</h3>
            <span className="shrink-0 font-semibold text-accent">₹{item.price}</span>
          </div>
          <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground leading-relaxed">
            {item.description}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between pt-2 border-t border-border/60">
          <span className="text-xs font-medium text-muted-foreground">{item.category}</span>

          {qty === 0 ? (
            <button
              type="button"
              disabled={!item.is_available}
              onClick={() => addItem(item)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-accent-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-muted px-1.5 py-1">
              <button
                type="button"
                aria-label={`Decrease quantity of ${item.name}`}
                onClick={() => updateQty(item.id, -1)}
                className="flex h-6 w-6 items-center justify-center rounded-md bg-surface text-foreground transition hover:bg-border"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-5 text-center text-xs font-bold">{qty}</span>
              <button
                type="button"
                aria-label={`Increase quantity of ${item.name}`}
                onClick={() => updateQty(item.id, 1)}
                className="flex h-6 w-6 items-center justify-center rounded-md bg-surface text-foreground transition hover:bg-border"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
