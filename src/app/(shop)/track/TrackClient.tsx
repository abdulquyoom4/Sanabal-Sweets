"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { STATUS_FLOW, STATUS_LABEL, money } from "@/lib/shop";
import { CheckIcon } from "@/components/Icons";

type Item = { id: number; title: string; unit: string; price: number; quantity: number };
type Order = { id: number; name: string; phone: string; address: string; city: string | null; status: string; subtotal: number; delivery_fee: number; total: number; created_at: string; items: Item[] };

export default function TrackClient() {
  const sp = useSearchParams();
  const placed = sp.get("placed") === "1";
  const [id, setId] = useState(sp.get("id") ?? "");
  const [phone, setPhone] = useState(sp.get("phone") ?? "");
  const [order, setOrder] = useState<Order | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const lookup = useCallback(async (i: string, p: string) => {
    setErr(""); setBusy(true);
    try {
      const r = await fetch(`/api/track?id=${encodeURIComponent(i)}&phone=${encodeURIComponent(p)}`);
      const d = await r.json();
      if (!r.ok) { setOrder(null); setErr(d.error); } else setOrder(d.order);
    } catch { setErr("Network error — please try again."); } finally { setBusy(false); }
  }, []);

  useEffect(() => { if (sp.get("id") && sp.get("phone")) lookup(sp.get("id")!, sp.get("phone")!); }, [sp, lookup]);

  const idx = order ? STATUS_FLOW.indexOf(order.status) : -1;
  return (
    <div className="container-x max-w-3xl py-10">
      {placed && order && (
        <div className="anim-rise mb-8 rounded-3xl bg-forest p-8 text-center text-white">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gold text-forest"><CheckIcon className="h-8 w-8" /></span>
          <h1 className="mt-4 text-3xl font-bold">Thank you, {order.name.split(" ")[0]}!</h1>
          <p className="mt-2 text-white/75">Your order <b className="text-gold-2">#{order.id}</b> is placed. We&apos;ll call you shortly to confirm. Save your order number and phone to track it anytime.</p>
        </div>
      )}
      {!placed && <h1 className="text-3xl font-bold text-forest sm:text-4xl">Track your order</h1>}

      {!order && (
        <form onSubmit={(e) => { e.preventDefault(); lookup(id, phone); }} className="card mt-6 grid gap-4 p-6 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div><label className="label" htmlFor="oid">Order number</label><input id="oid" required inputMode="numeric" className="input" placeholder="e.g. 12" value={id} onChange={(e) => setId(e.target.value)} /></div>
          <div><label className="label" htmlFor="ph">Phone used at checkout</label><input id="ph" required type="tel" className="input" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
          <button className="btn-primary !py-3" disabled={busy}>{busy ? "Searching…" : "Track"}</button>
          {err && <p role="alert" className="text-sm font-medium text-rose sm:col-span-3">{err}</p>}
        </form>
      )}

      {order && (
        <div className="card mt-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div><p className="text-sm text-muted">Order</p><p className="font-display text-2xl font-bold text-forest">#{order.id}</p></div>
            <span className={`chip !px-3 !py-1 text-sm ${order.status === "cancelled" ? "bg-rose/10 text-rose" : order.status === "delivered" ? "bg-green/10 text-green" : "bg-gold/20 text-forest"}`}>{STATUS_LABEL[order.status]}</span>
          </div>

          {order.status === "cancelled" ? <p className="mt-6 rounded-xl bg-rose/5 p-4 text-sm text-rose">This order was cancelled. Contact us if you think this is a mistake.</p> : (
            <ol className="mt-8 grid grid-cols-5 gap-1" aria-label="Order progress">
              {STATUS_FLOW.map((s, i) => (
                <li key={s} className="relative text-center">
                  {i > 0 && <span aria-hidden className={`absolute right-1/2 top-4 h-0.5 w-full ${i <= idx ? "bg-green" : "bg-line"}`} />}
                  <span className={`relative z-10 mx-auto grid h-8 w-8 place-items-center rounded-full border-2 text-xs font-bold ${i < idx ? "border-green bg-green text-white" : i === idx ? "border-gold bg-gold text-forest ring-4 ring-gold/25" : "border-line bg-white text-muted"}`}>{i < idx ? <CheckIcon className="h-4 w-4" /> : i + 1}</span>
                  <span className={`mt-2 block text-[11px] leading-tight sm:text-xs ${i <= idx ? "font-semibold text-forest" : "text-muted"}`}>{STATUS_LABEL[s]}</span>
                </li>
              ))}
            </ol>
          )}

          <ul className="mt-8 divide-y divide-line text-sm">
            {order.items.map((i) => <li key={i.id} className="flex justify-between py-2.5"><span>{i.quantity} × {i.title} <span className="text-muted">({i.unit})</span></span><span className="font-medium">{money(i.price * i.quantity)}</span></li>)}
          </ul>
          <dl className="mt-3 space-y-1.5 border-t border-line pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{money(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{order.delivery_fee ? money(order.delivery_fee) : "Free"}</dd></div>
            <div className="flex justify-between text-lg font-bold text-forest"><dt>Total (cash on delivery)</dt><dd>{money(order.total)}</dd></div>
          </dl>
          <p className="mt-5 rounded-xl bg-cream-2 p-3 text-sm text-muted">Delivering to <b className="text-ink">{order.address}{order.city ? `, ${order.city}` : ""}</b></p>
          <div className="mt-6 flex gap-3"><Link href="/menu" className="btn-primary">Order more</Link><button onClick={() => { setOrder(null); setErr(""); }} className="btn-ghost">Track another</button></div>
        </div>
      )}
    </div>
  );
}
