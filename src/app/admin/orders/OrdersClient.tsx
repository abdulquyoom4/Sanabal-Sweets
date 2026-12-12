"use client";
import { useCallback, useEffect, useState } from "react";
import { ORDER_STATUSES } from "@/lib/statuses";
import { STATUS_LABEL, money } from "@/lib/shop";
import Status from "@/components/Status";
import { useShop } from "@/components/Providers";

type Order = { id: number; name: string; phone: string; email: string | null; address: string; city: string | null; note: string | null; status: string; total: number; subtotal: number; delivery_fee: number; created_at: string; items: { title: string; quantity: number; unit: string }[] };

export default function OrdersClient() {
  const { toast } = useShop();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<number | null>(null);

  const load = useCallback(async () => {
    const r = await fetch("/api/orders" + (filter !== "all" ? `?status=${filter}` : ""));
    const d = await r.json(); if (r.ok) setOrders(d.orders);
  }, [filter]);
  useEffect(() => { load(); }, [load]);

  async function setStatus(id: number, status: string) {
    if (status === "cancelled" && !confirm(`Cancel order #${id}? Stock will be returned.`)) return;
    const r = await fetch(`/api/orders/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    const d = await r.json();
    if (!r.ok) return toast(d.error, "err");
    toast(`Order #${id} → ${STATUS_LABEL[status]}`); load();
  }

  const shown = (orders ?? []).filter((o) => !q || `${o.id} ${o.name} ${o.phone}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold text-forest">Orders</h1>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by # / name / phone" className="input sm:max-w-xs" aria-label="Search orders" />
        <div className="flex gap-2 overflow-x-auto pb-1">{["all", ...ORDER_STATUSES].map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-sm font-medium ${filter === s ? "border-green bg-green text-white" : "border-line bg-white"}`}>{s === "all" ? "All" : STATUS_LABEL[s]}</button>
        ))}</div>
      </div>

      {orders === null ? <p className="py-12 text-center text-muted">Loading…</p> : shown.length === 0 ? <div className="card p-12 text-center text-muted">No orders found.</div> : (
        <ul className="space-y-3">{shown.map((o) => (
          <li key={o.id} className="card overflow-hidden">
            <button onClick={() => setOpen(open === o.id ? null : o.id)} className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-3 p-4 text-left" aria-expanded={open === o.id}>
              <div><p className="font-bold text-forest">#{o.id} · {o.name}</p><p className="text-xs text-muted">{new Date(o.created_at).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" })} · {o.phone}</p></div>
              <div className="flex items-center gap-3"><Status s={o.status} /><b>{money(o.total)}</b></div>
            </button>
            {open === o.id && (
              <div className="anim-rise grid gap-5 border-t border-line bg-cream/50 p-4 md:grid-cols-2">
                <div className="space-y-3 text-sm">
                  <p><span className="text-muted">Address:</span> {o.address}{o.city ? `, ${o.city}` : ""}</p>
                  {o.email && <p><span className="text-muted">Email:</span> {o.email}</p>}
                  {o.note && <p className="rounded-lg bg-gold/15 p-2.5"><span className="font-semibold">Note:</span> {o.note}</p>}
                  <a href={`tel:${o.phone}`} className="btn-ghost !py-1.5">📞 Call customer</a>
                </div>
                <div>
                  <ul className="divide-y divide-line text-sm">{o.items.map((i, k) => <li key={k} className="flex justify-between py-1.5"><span>{i.quantity} × {i.title}</span><span className="text-muted">{i.unit}</span></li>)}</ul>
                  <p className="mt-2 text-right text-sm text-muted">Delivery: {o.delivery_fee ? money(o.delivery_fee) : "Free"} · <b className="text-forest">Total {money(o.total)}</b></p>
                  {o.status !== "cancelled" && (
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <label className="text-sm font-medium" htmlFor={`s${o.id}`}>Status</label>
                      <select id={`s${o.id}`} value={o.status} onChange={(e) => setStatus(o.id, e.target.value)} className="input !w-auto !py-1.5">
                        {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                      </select>
                    </div>
                  )}
                </div>
              </div>
            )}
          </li>
        ))}</ul>
      )}
    </div>
  );
}
