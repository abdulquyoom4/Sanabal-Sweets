import { z } from "zod";
import { connect, Item, Order, ORDER_STATUSES } from "@/lib/db";
import { getUser, requireAdmin } from "@/lib/auth";
import { getOrder } from "@/lib/orders";
import { ok, fail, handleError } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_: Request, { params }: Ctx) {
  try {
    const o = await getOrder(Number((await params).id));
    if (!o) return fail("Order not found", 404);
    const [admin, user] = [await requireAdmin(), await getUser()];
    if (!admin && !(user && o.user_id === user.id)) return fail("Not allowed", 403);
    return ok({ order: o });
  } catch (e) { return handleError(e); }
}

const patch = z.object({ status: z.enum(ORDER_STATUSES) });

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    if (!(await requireAdmin())) return fail("Admin access only", 403);
    const orderNo = Number((await params).id);
    const { status } = patch.parse(await req.json());
    const o = await getOrder(orderNo);
    if (!o) return fail("Order not found", 404);
    if (o.status === "cancelled" && status !== "cancelled") return fail("A cancelled order can't be reopened", 409);
    // Only the first transition to "cancelled" returns stock (guarded so a double-click can't restock twice).
    const r = await Order.updateOne({ orderNo, status: { $ne: status } }, { $set: { status } });
    if (r.modifiedCount && status === "cancelled" && o.status !== "cancelled") {
      for (const i of o.items) await Item.updateOne({ itemCode: i.code }, { $inc: { quantity: i.quantity } });
    }
    return ok({ ok: true });
  } catch (e) { return handleError(e); }
}
