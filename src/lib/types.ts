export type Category = "Coffee" | "Snacks" | "Desserts" | "Combos";

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: Category;
  price: number;
  is_veg: boolean;
  is_available: boolean;
  image_url: string;
  created_at: string;
}

export interface OrderItem {
  item_id: string;
  name: string;
  qty: number;
  price: number;
  note?: string;
}

export type OrderType = "dine-in" | "takeaway";
export type PaymentMethod = "Counter" | "UPI";
export type OrderStatus = "pending" | "preparing" | "completed" | "cancelled";

export interface Order {
  id: string;
  customer_name: string;
  phone?: string;
  order_type: OrderType;
  table_number?: string | null;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  total_amount: number;
  payment_method: PaymentMethod;
  status: OrderStatus;
  created_at: string;
}

export interface CartItem {
  menuItem: MenuItem;
  qty: number;
  note: string;
}
