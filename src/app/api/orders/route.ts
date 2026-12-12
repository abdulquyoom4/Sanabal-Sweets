import { z } from "zod";
import { isValidObjectId } from "mongoose";
import { connect, Item, Order, nextOrderNo, type ItemDoc, type OrderDoc } from "@/lib/db";
import { getUser, requireAdmin } from "@/lib/auth";
import { ok, fail, handleError, HttpError, rateLimit, ipOf } from "@/lib/api";
import { deliveryFor } from "@/lib/shop";
import { toOrder } from "@/lib/serialize";

export const dynamic = "force-dynamic";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  phone: z.string().trim().regex(/^[+\d][\d\s-]{8,17}$/, "Enter a valid phone number"),
  address: z.string().trim().min(8, "Please enter a full delivery address").max(300),
  city: z.string().trim().max(60).optional(),
  note: z.string().trim().max(300).optional(),
  payment: z.enum(["cod"]).default("cod"),
  items: z.array(z.object({ id: z.string().min(1), quantity: z.coerce.number().int().min(1).max(50) })).min(1, "Your cart is empty").max(40),
});

export async function POST(req: Request) {
  try {
    rateLimit("order:" + ipOf(req), 8, 60_000);
    const body = schema.parse(await req.json());
    const user = await getUser();
    await connect();

    const merged = new Map<string, number>();
    for (const it of body.items) merged.set(it.id, (merged.get(it.id) ?? 0) + it.quantity);

    // Reserve stock line by line with an atomic conditional decrement; undo everything if one line fails.
    const taken: { id: string; q: number }[] = [];
    const lines: { code: string; title: string; unit: string; price: number; q: number }[] = [];
    const undo = () => Promise.all(taken.map((t) => Item.updateOne({ _id: t.id }, { $inc: { quantity: t.q } })));
    try {
      for (const [id, q] of merged) {
        if (!isValidObjectId(id)) throw new HttpError("One of the items in your cart is no longer available. Please review your cart.", 409);
        const d = await Item.findOneAndUpdate({ _id: id, active: { $ne: false }, quantity: { $gte: q } }, { $inc: { quantity: -q } }, { returnDocument: "after" }).lean<ItemDoc>();
        if (!d) {
          const cur = await Item.findById(id).lean<ItemDoc>();
          if (!cur || cur.active === false) throw new HttpError("One of the items in your cart is no longer available. Please review your cart.", 409);
          throw new HttpError(cur.quantity <= 0 ? `${cur.title} is out of stock` : `Only ${cur.quantity} of ${cur.title} left`, 409);
        }
        taken.push({ id, q });
        lines.push({ code: d.itemCode ?? "", title: d.title, unit: d.unit ?? "", price: d.price, q });
      }
      const subtotal = lines.reduce((n, l) => n + l.price * l.q, 0);
      const fee = deliveryFor(subtotal);
      const o = await Order.create({
        orderNo: await nextOrderNo(),
        userId: user?.id, name: body.name, email: body.email || undefined, phone: body.phone, address: body.address,
        city: body.city || undefined, note: body.note || undefined, payment: body.payment,
        orderItems: lines.map((l) => ({ itemCode: l.code, title: l.title, unit: l.unit, price: l.price, quantity: l.q })),
        subtotal, deliveryFee: fee, total: subtotal + fee,
      });
      return ok({ id: o.orderNo }, 201);
    } catch (e) { await undo(); throw e; }
  } catch (e) { return handleError(e); }
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    await connect();
    let docs: OrderDoc[];
    if (url.searchParams.get("mine") === "1") {
      const u = await getUser();
      if (!u) return fail("Please log in", 401);
      docs = await Order.find({ userId: u.id }).sort({ orderNo: -1 }).lean<OrderDoc[]>();
    } else {
      if (!(await requireAdmin())) return fail("Admin access only", 403);
      const status = url.searchParams.get("status");
      docs = await Order.find(status ? { status } : {}).sort({ orderNo: -1 }).limit(500).lean<OrderDoc[]>();
    }
    return ok({ orders: docs.map(toOrder) });
  } catch (e) { return handleError(e); }
}
