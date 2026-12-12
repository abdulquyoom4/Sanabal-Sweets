import "server-only";
import { connect, Contact, Item, Order } from "./db";

const TZ = "Asia/Karachi"; // shop timezone (UTC+5) for "today" and daily buckets
const created = { $ifNull: ["$createdAt", { $toDate: "$_id" }] };
const live = { $ne: ["$status", "cancelled"] };

export async function getStats() {
  await connect();
  const now = Date.now();
  const dayMs = 86_400_000, off = 5 * 3_600_000;
  const startToday = new Date(Math.floor((now + off) / dayMs) * dayMs - off);
  const daysAgo = (n: number) => new Date(now - n * dayMs);
  const sum = (from: Date) => ({ $sum: { $cond: [{ $and: [live, { $gte: [created, from] }] }, { $ifNull: ["$total", 0] }, 0] } });

  const [revAgg, counts, daily, top, low, unread, products, recent] = await Promise.all([
    Order.aggregate([{ $group: { _id: null, today: sum(startToday), week: sum(daysAgo(7)), month: sum(daysAgo(30)), total: { $sum: { $cond: [live, { $ifNull: ["$total", 0] }, 0] } } } }]),
    Order.aggregate([{ $group: { _id: { $ifNull: ["$status", "pending"] }, c: { $sum: 1 } } }]),
    Order.aggregate([
      { $match: { $expr: { $and: [live, { $gte: [created, daysAgo(13)] }] } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: created, timezone: TZ } }, revenue: { $sum: { $ifNull: ["$total", 0] } }, orders: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $match: { $expr: live } }, { $unwind: "$orderItems" },
      { $group: { _id: "$orderItems.title", qty: { $sum: "$orderItems.quantity" }, revenue: { $sum: { $multiply: ["$orderItems.quantity", "$orderItems.price"] } } } },
      { $sort: { qty: -1 } }, { $limit: 5 },
    ]),
    Item.find({ active: { $ne: false }, quantity: { $lte: 5 } }).sort({ quantity: 1 }).limit(6).lean<{ _id: unknown; title: string; quantity: number }[]>(),
    Contact.countDocuments({ isRead: { $ne: true } }),
    Item.estimatedDocumentCount(),
    Order.find().sort({ orderNo: -1 }).limit(6).lean<{ orderNo?: number; name: string; total?: number; subtotal?: number; status?: string; createdAt?: Date; _id: { getTimestamp(): Date } }[]>(),
  ]);

  const r = revAgg[0] ?? { today: 0, week: 0, month: 0, total: 0 };
  return {
    rev: { today: r.today, week: r.week, month: r.month, total: r.total },
    counts: counts.map((c) => ({ status: c._id as string, c: c.c as number })),
    daily: daily.map((d) => ({ day: d._id as string, revenue: d.revenue as number, orders: d.orders as number })),
    top: top.map((t) => ({ title: t._id as string, qty: t.qty as number, revenue: t.revenue as number })),
    low: low.map((p) => ({ id: String(p._id), title: p.title, stock: p.quantity })),
    unread, products,
    recent: recent.map((o) => ({ id: o.orderNo ?? 0, name: o.name, total: o.total ?? o.subtotal ?? 0, status: o.status ?? "pending", created_at: (o.createdAt ?? o._id.getTimestamp()).toISOString() })),
  };
}
