import { getOrder, samePhone } from "@/lib/orders";
import { ok, fail, handleError, rateLimit, ipOf } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    rateLimit("track:" + ipOf(req), 20, 60_000);
    const q = new URL(req.url).searchParams;
    const id = Number((q.get("id") || "").replace(/\D/g, ""));
    const phone = q.get("phone") || "";
    const o = id ? await getOrder(id) : undefined;
    // Same message for wrong id or wrong phone so order numbers can't be probed.
    if (!o || !samePhone(o.phone, phone)) return fail("We couldn't find an order with those details", 404);
    const { email: _e, user_id: _u, _id: _i, ...safe } = o;
    return ok({ order: safe });
  } catch (e) { return handleError(e); }
}
