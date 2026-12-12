import "server-only";
import type { ItemDoc, OrderDoc, ContactDoc } from "./db";

/** Plain, JSON-safe shapes used by the UI (same shape the pages already expect). */
export type Product = {
  id: string; code: string; title: string; description: string; price: number; unit: string;
  category: string; image: string | null; stock: number; featured: number; active: number;
};
export type OrderItem = { id: string; code: string; title: string; unit: string; price: number; quantity: number };
export type OrderStatus = "pending" | "confirmed" | "preparing" | "out_for_delivery" | "delivered" | "cancelled";
export type OrderOut = {
  id: number; _id: string; user_id: string | null; name: string; email: string | null; phone: string; address: string;
  city: string | null; note: string | null; payment: string; status: OrderStatus; subtotal: number;
  delivery_fee: number; total: number; created_at: string; items: OrderItem[];
};
export type MessageOut = { id: string; name: string; email: string; message: string; is_read: number; created_at: string };

/** Old data stores images as bare file names ("barfi.webp"), "images/x.webp", paths or URLs. Make any of them a valid src. */
export function normalizeImage(v?: string | null): string | null {
  const s = (v ?? "").trim();
  if (!s) return null;
  if (/^(https?:\/\/|data:)/i.test(s)) return s;
  const path = s.startsWith("/") ? s : s.startsWith("images/") ? "/" + s : "/images/" + s;
  return s.includes("%") ? path : encodeURI(path);
}

export const toProduct = (d: ItemDoc): Product => ({
  id: String(d._id), code: d.itemCode ?? "", title: d.title, description: d.description ?? "", price: d.price,
  unit: d.unit ?? "per kg", category: d.category, image: normalizeImage(d.image), stock: d.quantity,
  featured: d.featured ? 1 : 0, active: d.active === false ? 0 : 1,
});

export const toOrder = (o: OrderDoc): OrderOut => {
  const subtotal = o.subtotal ?? o.orderItems.reduce((n, i) => n + i.price * i.quantity, 0);
  return {
    id: o.orderNo ?? 0, _id: String(o._id), user_id: o.userId ? String(o.userId) : null,
    name: o.name, email: o.email ?? null, phone: o.phone, address: o.address, city: o.city ?? null, note: o.note ?? null,
    payment: o.payment ?? "cod", status: (o.status as OrderStatus) ?? "pending", subtotal,
    delivery_fee: o.deliveryFee ?? 0, total: o.total ?? subtotal,
    created_at: (o.createdAt ?? (o._id as unknown as { getTimestamp(): Date }).getTimestamp()).toISOString(),
    items: o.orderItems.map((i, k) => ({ id: `${o._id}-${k}`, code: i.itemCode, title: i.title, unit: i.unit || "", price: i.price, quantity: i.quantity })),
  };
};

export const toMessage = (c: ContactDoc): MessageOut => ({
  id: String(c._id), name: c.name, email: c.email, message: c.message, is_read: c.isRead ? 1 : 0,
  created_at: (c.createdAt ?? (c._id as unknown as { getTimestamp(): Date }).getTimestamp()).toISOString(),
});
