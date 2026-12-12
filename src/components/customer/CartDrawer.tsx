"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { createOrder } from "@/lib/db";
import { OrderType, PaymentMethod } from "@/lib/types";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const router = useRouter();
  const {
    items,
    subtotal,
    tax,
    grandTotal,
    updateQty,
    updateNote,
    removeItem,
    clearCart,
  } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [orderType, setOrderType] = useState<OrderType>("dine-in");
  const [tableNumber, setTableNumber] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI");
  const [error, setError] = useState("");

  if (!open) return null;

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!customerName.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (orderType === "dine-in" && !tableNumber.trim()) {
      setError("Please enter your table number for Dine-in.");
      return;
    }
    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    const order = createOrder({
      customer_name: customerName.trim(),
      phone: phone.trim() || undefined,
      order_type: orderType,
      table_number: orderType === "dine-in" ? tableNumber.trim() : null,
      items: items.map((i) => ({
        item_id: i.menuItem.id,
        name: i.menuItem.name,
        qty: i.qty,
        price: i.menuItem.price,
        note: i.note.trim() || undefined,
      })),
      subtotal,
      tax,
      total_amount: grandTotal,
      payment_method: paymentMethod,
    });

    clearCart();
    onClose();
    router.push(`/order/${order.id}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-label="Your Order Cart"
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-border bg-surface shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-accent" />
            <h2 className="text-lg font-bold">Your Order</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-surface-muted hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <ShoppingBag className="h-12 w-12 text-muted-foreground/40" />
              <p className="mt-3 text-sm font-medium text-muted-foreground">
                Your cart is empty
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Add items from the menu to get started.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {items.map(({ menuItem, qty, note }) => (
                  <div
                    key={menuItem.id}
                    className="rounded-xl border border-border bg-background p-3 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold">{menuItem.name}</p>
                        <p className="text-xs text-muted-foreground">
                          ₹{menuItem.price} × {qty} = ₹{menuItem.price * qty}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label={`Decrease ${menuItem.name}`}
                          onClick={() => updateQty(menuItem.id, -1)}
                          className="flex h-6 w-6 items-center justify-center rounded border border-border bg-surface hover:bg-surface-muted"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-4 text-center text-xs font-semibold">
                          {qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase ${menuItem.name}`}
                          onClick={() => updateQty(menuItem.id, 1)}
                          className="flex h-6 w-6 items-center justify-center rounded border border-border bg-surface hover:bg-surface-muted"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove ${menuItem.name}`}
                          onClick={() => removeItem(menuItem.id)}
                          className="ml-1 flex h-6 w-6 items-center justify-center rounded text-rose-500 hover:bg-rose-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => updateNote(menuItem.id, e.target.value)}
                      placeholder="Cooking note (e.g. Less sugar, Extra hot)"
                      className="w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs placeholder:text-muted-foreground focus:ring-1 focus:ring-accent focus:outline-none"
                    />
                  </div>
                ))}
              </div>

              <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-3 pt-2 border-t border-border">
                <h3 className="text-sm font-semibold">Order Details</h3>

                {error && (
                  <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {error}
                  </p>
                )}

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    Phone Number (Optional)
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-accent focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setOrderType("dine-in")}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      orderType === "dine-in"
                        ? "border-accent bg-accent/15 text-accent"
                        : "border-border bg-background text-muted-foreground"
                    }`}
                  >
                    Dine-in
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderType("takeaway")}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      orderType === "takeaway"
                        ? "border-accent bg-accent/15 text-accent"
                        : "border-border bg-background text-muted-foreground"
                    }`}
                  >
                    Takeaway
                  </button>
                </div>

                {orderType === "dine-in" && (
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Table Number *
                    </label>
                    <input
                      type="text"
                      required
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                      placeholder="e.g. 4"
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-accent focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("UPI")}
                      className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                        paymentMethod === "UPI"
                          ? "border-accent bg-accent/15 text-accent"
                          : "border-border bg-background text-muted-foreground"
                      }`}
                    >
                      UPI
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("Counter")}
                      className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                        paymentMethod === "Counter"
                          ? "border-accent bg-accent/15 text-accent"
                          : "border-border bg-background text-muted-foreground"
                      }`}
                    >
                      Pay at Counter
                    </button>
                  </div>
                </div>
              </form>
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-border bg-surface-muted/60 px-5 py-4 space-y-3">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>GST (5%)</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-border text-sm font-bold text-foreground">
                <span>Grand Total</span>
                <span>₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-3 text-sm font-semibold text-accent-foreground transition hover:opacity-90"
            >
              Place Order
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
