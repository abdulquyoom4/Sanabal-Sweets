import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getUser } from "@/lib/auth";
import { connect, Order, type OrderDoc } from "@/lib/db";
import { toOrder } from "@/lib/serialize";
import { STATUS_LABEL, money } from "@/lib/shop";

export const metadata: Metadata = { title: "My orders" };
export const dynamic = "force-dynamic";

export default async function Account() {
  const u = await getUser();
  if (!u) redirect("/login?next=/account");
  await connect();
  const orders = (await Order.find({ userId: u.id }).sort({ orderNo: -1 }).lean<OrderDoc[]>()).map(toOrder);
  return (
    <div className="container-x max-w-3xl py-10">
      <h1 className="text-3xl font-bold text-forest sm:text-4xl">Hello, {u.fullname.split(" ")[0]}</h1>
      <p className="mt-1 text-muted">{u.email}</p>
      <h2 className="mt-8 text-xl font-bold text-forest">Your orders</h2>
      {orders.length === 0 ? (
        <div className="card mt-4 p-10 text-center"><p className="text-muted">You haven&apos;t placed any orders yet.</p><Link href="/menu" className="btn-primary mt-4">Start ordering</Link></div>
      ) : (
        <ul className="mt-4 space-y-3">
          {orders.map((o) => (
            <li key={o.id}><Link href={`/track?id=${o.id}&phone=${encodeURIComponent(o.phone)}`} className="card flex items-center justify-between gap-3 p-4 transition hover:border-green">
              <div><p className="font-display text-lg font-bold text-forest">Order #{o.id}</p><p className="text-sm text-muted">{new Date(o.created_at).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" })}</p></div>
              <div className="text-right"><p className="font-bold text-forest">{money(o.total)}</p><span className="chip bg-gold/20 text-forest">{STATUS_LABEL[o.status]}</span></div>
            </Link></li>
          ))}
        </ul>
      )}
    </div>
  );
}
