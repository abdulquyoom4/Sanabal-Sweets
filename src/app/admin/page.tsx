import Link from "next/link";
import { getStats } from "@/lib/stats";
import { money } from "@/lib/shop";
import Status from "@/components/Status";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const s = await getStats();
  const total = s.counts.reduce((n, c) => n + c.c, 0);
  const count = (st: string) => s.counts.find((c) => c.status === st)?.c ?? 0;
  const max = Math.max(1, ...s.daily.map((d) => d.revenue));
  const cards = [
    ["Today's sales", money(s.rev.today), "text-green"],
    ["Last 7 days", money(s.rev.week), "text-forest"],
    ["Last 30 days", money(s.rev.month), "text-forest"],
    ["Pending orders", String(count("pending")), count("pending") ? "text-rose" : "text-forest"],
  ];
  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-bold text-forest">Dashboard</h1><p className="text-sm text-muted">{total} orders · {s.products} products · {s.unread} unread messages</p></div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {cards.map(([l, v, c]) => <div key={l} className="card p-5"><p className="text-sm text-muted">{l}</p><p className={`mt-1 font-display text-2xl font-bold sm:text-3xl ${c}`}>{v}</p></div>)}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="card p-5">
          <h2 className="text-lg font-bold text-forest">Sales — last 14 days</h2>
          {s.daily.length === 0 ? <p className="py-12 text-center text-sm text-muted">No sales yet. Orders will appear here.</p> : (
            <div className="mt-8 flex h-48 gap-1.5 sm:gap-2" role="img" aria-label="Daily sales bar chart">
              {s.daily.map((d) => (
                <div key={d.day} className="group relative flex h-full flex-1 flex-col items-center">
                  <span className="pointer-events-none absolute -top-8 z-10 hidden whitespace-nowrap rounded-lg bg-forest px-2 py-1 text-xs text-white group-hover:block">{money(d.revenue)} · {d.orders} order{d.orders > 1 ? "s" : ""}</span>
                  <div className="flex w-full flex-1 items-end"><div className="mx-auto w-full max-w-14 rounded-t-md bg-green transition group-hover:bg-gold" style={{ height: `${Math.max(4, (d.revenue / max) * 100)}%` }} /></div>
                  <span className="mt-1.5 text-[10px] text-muted">{d.day.slice(5)}</span>
                </div>
              ))}
            </div>
          )}
        </section>
        <section className="card p-5">
          <h2 className="text-lg font-bold text-forest">Top sellers</h2>
          {s.top.length === 0 ? <p className="py-8 text-center text-sm text-muted">No data yet.</p> : (
            <ol className="mt-3 space-y-3">{s.top.map((t, i) => (
              <li key={t.title} className="flex items-center gap-3"><span className="grid h-7 w-7 place-items-center rounded-full bg-cream-2 text-xs font-bold text-green">{i + 1}</span><span className="flex-1 truncate text-sm font-medium">{t.title}</span><span className="text-sm text-muted">{t.qty} sold</span></li>
            ))}</ol>
          )}
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="card p-5">
          <div className="flex items-center justify-between"><h2 className="text-lg font-bold text-forest">Recent orders</h2><Link href="/admin/orders" className="text-sm font-semibold text-green hover:underline">View all →</Link></div>
          {s.recent.length === 0 ? <p className="py-8 text-center text-sm text-muted">No orders yet.</p> : (
            <ul className="mt-3 divide-y divide-line">{s.recent.map((o) => (
              <li key={o.id} className="flex items-center justify-between gap-3 py-3 text-sm"><span><b>#{o.id}</b> · {o.name}</span><span className="flex items-center gap-3"><Status s={o.status} /><b className="w-24 text-right">{money(o.total)}</b></span></li>
            ))}</ul>
          )}
        </section>
        <section className="card p-5">
          <h2 className="text-lg font-bold text-forest">Low stock</h2>
          {s.low.length === 0 ? <p className="py-8 text-center text-sm text-muted">All items are well stocked ✓</p> : (
            <ul className="mt-3 divide-y divide-line">{s.low.map((p) => (
              <li key={p.id} className="flex items-center justify-between py-2.5 text-sm"><span>{p.title}</span><span className={`chip ${p.stock === 0 ? "bg-rose/10 text-rose" : "bg-amber-100 text-amber-800"}`}>{p.stock === 0 ? "Out" : `${p.stock} left`}</span></li>
            ))}</ul>
          )}
          <Link href="/admin/products" className="btn-ghost mt-3 w-full">Manage stock</Link>
        </section>
      </div>
    </div>
  );
}
