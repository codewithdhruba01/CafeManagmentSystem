import { MenuItem, Order, OrderStatus } from "./types";
import { SEED_MENU_ITEMS, SEED_ORDERS } from "./seed";

const MENU_KEY = "cafe_menu_items_v1";
const ORDERS_KEY = "cafe_orders_v1";
const CHANNEL_NAME = "cafe_realtime_sync";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function broadcastUpdate(type: "menu" | "orders") {
  if (!isBrowser()) return;
  try {
    const channel = new BroadcastChannel(CHANNEL_NAME);
    channel.postMessage({ type });
    channel.close();
  } catch {
    // BroadcastChannel not supported; storage event still works across tabs
  }
  window.dispatchEvent(new CustomEvent("cafe-sync", { detail: { type } }));
}

export function getMenuItems(): MenuItem[] {
  if (!isBrowser()) return SEED_MENU_ITEMS;
  const raw = localStorage.getItem(MENU_KEY);
  if (!raw) {
    localStorage.setItem(MENU_KEY, JSON.stringify(SEED_MENU_ITEMS));
    return SEED_MENU_ITEMS;
  }
  try {
    return JSON.parse(raw) as MenuItem[];
  } catch {
    return SEED_MENU_ITEMS;
  }
}

export function saveMenuItems(items: MenuItem[]): void {
  if (!isBrowser()) return;
  localStorage.setItem(MENU_KEY, JSON.stringify(items));
  broadcastUpdate("menu");
}

export function getOrders(): Order[] {
  if (!isBrowser()) return SEED_ORDERS;
  const raw = localStorage.getItem(ORDERS_KEY);
  if (!raw) {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(SEED_ORDERS));
    return SEED_ORDERS;
  }
  try {
    return JSON.parse(raw) as Order[];
  } catch {
    return SEED_ORDERS;
  }
}

export function saveOrders(orders: Order[]): void {
  if (!isBrowser()) return;
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  broadcastUpdate("orders");
}

export function createOrder(
  input: Omit<Order, "id" | "status" | "created_at">
): Order {
  const orders = getOrders();
  const nextNum = 101 + orders.length;
  const newOrder: Order = {
    ...input,
    id: `ORD-${nextNum}`,
    status: "pending",
    created_at: new Date().toISOString(),
  };
  saveOrders([newOrder, ...orders]);
  return newOrder;
}

export function updateOrderStatus(orderId: string, status: OrderStatus): Order[] {
  const orders = getOrders();
  const updated = orders.map((o) => (o.id === orderId ? { ...o, status } : o));
  saveOrders(updated);
  return updated;
}

export function getOrderById(orderId: string): Order | undefined {
  return getOrders().find((o) => o.id === orderId);
}

export function subscribeToSync(
  onUpdate: (type: "menu" | "orders" | "all") => void
): () => void {
  if (!isBrowser()) return () => {};

  const handleCustom = (e: Event) => {
    const detail = (e as CustomEvent<{ type: "menu" | "orders" }>).detail;
    onUpdate(detail?.type ?? "all");
  };

  const handleStorage = (e: StorageEvent) => {
    if (e.key === MENU_KEY) onUpdate("menu");
    else if (e.key === ORDERS_KEY) onUpdate("orders");
  };

  let channel: BroadcastChannel | null = null;
  try {
    channel = new BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = (e) => {
      onUpdate(e.data?.type ?? "all");
    };
  } catch {
    // ignore
  }

  window.addEventListener("cafe-sync", handleCustom);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener("cafe-sync", handleCustom);
    window.removeEventListener("storage", handleStorage);
    channel?.close();
  };
}
