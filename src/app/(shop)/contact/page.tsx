"use client";
import { useState } from "react";
import { SHOP } from "@/lib/shop";
import { ClockIcon, PhoneIcon, PinIcon } from "@/components/Icons";
import { useShop } from "@/components/Providers";

export default function Contact() {
  const { toast } = useShop();
  const [f, setF] = useState({ name: "", email: "", message: "" });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { setErr(d.error || "Could not send message"); return; }
    setSent(true); setF({ name: "", email: "", message: "" }); toast("Message sent — thank you!");
  }
  return (
    <div className="container-x py-12">
      <p className="text-sm font-semibold uppercase tracking-widest text-gold">Get in touch</p>
      <h1 className="mt-1 text-4xl font-bold text-forest sm:text-5xl">Contact us</h1>
      <div className="mt-10 grid gap-8 md:grid-cols-[1fr_1.1fr]">
        <div className="space-y-4">
          {[[PhoneIcon, "Call or WhatsApp", SHOP.phone, `tel:${SHOP.phone.replace(/\s/g, "")}`], [PinIcon, "Visit the shop", SHOP.address, SHOP.mapUrl], [ClockIcon, "Opening hours", SHOP.hours, ""]].map(([I, t, v, h]) => {
            const Icon = I as typeof PhoneIcon;
            const body = <><span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-cream-2 text-green"><Icon /></span><span><span className="block text-sm text-muted">{t as string}</span><span className="font-semibold text-forest">{v as string}</span></span></>;
            return h ? <a key={t as string} href={h as string} target={(h as string).startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="card flex items-center gap-4 p-4 transition hover:border-green">{body}</a> : <div key={t as string} className="card flex items-center gap-4 p-4">{body}</div>;
          })}
          <a href={`https://wa.me/${SHOP.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn-gold w-full !py-3">Chat on WhatsApp</a>
        </div>
        <form onSubmit={submit} className="card space-y-4 p-6">
          {sent && <p role="status" className="rounded-xl bg-green/10 p-3 text-sm font-medium text-green">✓ Thanks! We received your message and will get back to you soon.</p>}
          <div><label className="label" htmlFor="n">Your name</label><input id="n" required className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
          <div><label className="label" htmlFor="e">Email</label><input id="e" required type="email" className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
          <div><label className="label" htmlFor="m">Message</label><textarea id="m" required rows={5} className="input" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></div>
          {err && <p role="alert" className="text-sm font-medium text-rose">{err}</p>}
          <button className="btn-primary w-full !py-3" disabled={busy}>{busy ? "Sending…" : "Send message"}</button>
        </form>
      </div>
    </div>
  );
}
