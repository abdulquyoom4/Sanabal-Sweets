"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useShop } from "@/components/Providers";
import { deliveryFor, money } from "@/lib/shop";

export default function Checkout() {
  const { lines, subtotal, clear, toast } = useShop();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [f, setF] = useState({ name: "", email: "", phone: "", address: "", city: "", note: "" });

  useEffect(() => {
    setMounted(true);
    fetch("/api/auth/me").then((r) => r.json()).then(({ user }) => {
      if (user) setF((x) => ({ ...x, name: x.name || user.fullname, email: x.email || user.email }));
    }).catch(() => {});
  }, []);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  if (!mounted) return null;
  if (lines.length === 0) return (
    <div className="container-x py-20 text-center"><h1 className="text-3xl font-bold text-forest">Nothing to check out</h1><Link href="/menu" className="btn-primary mt-6">Browse the menu</Link></div>
  );
  const fee = deliveryFor(subtotal);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, items: lines.map((l) => ({ id: l.id, quantity: l.quantity })) }),
      });
      const data = await res.json();
      if (!res.ok) { setErr(data.error || "Could not place order"); toast(data.error || "Could not place order", "err"); return; }
      clear();
      router.push(`/track?id=${data.id}&phone=${encodeURIComponent(f.phone)}&placed=1`);
    } catch { setErr("Network error — please try again."); }
    finally { setBusy(false); }
  }

  return (
    <div className="container-x py-10">
      <h1 className="text-3xl font-bold text-forest sm:text-4xl">Checkout</h1>
      <form onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="card space-y-5 p-6">
          <h2 className="text-xl font-bold text-forest">Delivery details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="name">Full name *</label><input id="name" required autoComplete="name" className="input" value={f.name} onChange={set("name")} /></div>
            <div><label className="label" htmlFor="phone">Phone *</label><input id="phone" required type="tel" autoComplete="tel" inputMode="tel" placeholder="03xx xxxxxxx" className="input" value={f.phone} onChange={set("phone")} /></div>
          </div>
          <div><label className="label" htmlFor="email">Email <span className="font-normal text-muted">(optional)</span></label><input id="email" type="email" autoComplete="email" className="input" value={f.email} onChange={set("email")} /></div>
          <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
            <div><label className="label" htmlFor="address">Delivery address *</label><input id="address" required autoComplete="street-address" className="input" placeholder="House, street, area" value={f.address} onChange={set("address")} /></div>
            <div><label className="label" htmlFor="city">City</label><input id="city" autoComplete="address-level2" className="input" value={f.city} onChange={set("city")} /></div>
          </div>
          <div><label className="label" htmlFor="note">Order note <span className="font-normal text-muted">(optional)</span></label><textarea id="note" rows={2} className="input" placeholder="Cake message, delivery time, etc." value={f.note} onChange={set("note")} /></div>
          <div className="rounded-xl border-2 border-green bg-green/5 p-4"><p className="font-semibold text-forest">💵 Cash on delivery</p><p className="text-sm text-muted">Pay in cash when your order arrives.</p></div>
          {err && <p role="alert" className="rounded-xl bg-rose/10 p-3 text-sm font-medium text-rose">{err}</p>}
        </div>

        <aside className="card h-fit p-6 lg:sticky lg:top-24">
          <h2 className="text-xl font-bold text-forest">Your order</h2>
          <ul className="mt-4 divide-y divide-line text-sm">
            {lines.map((l) => <li key={l.id} className="flex justify-between gap-3 py-2.5"><span>{l.quantity} × {l.title}</span><span className="font-medium">{money(l.quantity * l.price)}</span></li>)}
          </ul>
          <dl className="mt-3 space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{money(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{fee === 0 ? "Free" : money(fee)}</dd></div>
            <div className="flex justify-between pt-1 text-lg font-bold text-forest"><dt>Total</dt><dd>{money(subtotal + fee)}</dd></div>
          </dl>
          <button disabled={busy} className="btn-gold mt-6 w-full !py-3 text-base">{busy ? "Placing order…" : "Place order"}</button>
          <Link href="/cart" className="mt-3 block text-center text-sm text-green hover:underline">← Back to cart</Link>
        </aside>
      </form>
    </div>
  );
}
