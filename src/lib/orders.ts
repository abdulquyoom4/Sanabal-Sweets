import "server-only";
import { connect, Order, type OrderDoc } from "./db";
import { toOrder, type OrderOut } from "./serialize";

/** Look up by the friendly order number (#1, #2 …) shown to customers. */
export async function getOrder(orderNo: number): Promise<OrderOut | undefined> {
  if (!Number.isInteger(orderNo) || orderNo < 1) return undefined;
  await connect();
  const o = await Order.findOne({ orderNo }).lean<OrderDoc>();
  return o ? toOrder(o) : undefined;
}
export const digits = (s: string) => s.replace(/\D/g, "");
/** Compare phone numbers by their last 10 digits so +92 / 0 prefixes don't matter. */
export const samePhone = (a: string, b: string) => digits(a).slice(-10) === digits(b).slice(-10) && digits(a).length >= 10;
