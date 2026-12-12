"use client";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { money } from "@/lib/shop";
import { useShop } from "@/components/Providers";
import { PlusIcon } from "@/components/Icons";

type P = { id: string; code: string; title: string; description: string; price: number; unit: string; category: string; image: string | null; stock: number; featured: number; active: number };
type Form = { code: string; title: string; description: string; price: string; unit: string; category: string; image: string; stock: string; featured: boolean; active: boolean };
const empty: Form = { code: "", title: "", description: "", price: "", unit: "per kg", category: "", image: "", stock: "10", featured: false, active: true };

export default function ProductsClient() {
  const { toast } = useShop();
  const [items, setItems] = useState<P[] | null>(null);
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<{ id: string | null; form: Form } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const load = useCallback(async () => { const r = await fetch("/api/products?all=1"); if (r.ok) setItems((await r.json()).products); }, []);
  useEffect(() => { load(); }, [load]);

  const cats = [...new Set((items ?? []).map((p) => p.category))];
  const open = (p?: P) => { setErr(""); setEdit(p ? { id: p.id, form: { code: p.code, title: p.title, description: p.description, price: String(p.price), unit: p.unit, category: p.category, image: p.image ?? "", stock: String(p.stock), featured: !!p.featured, active: !!p.active } } : { id: null, form: { ...empty } }); };
  const upd = (k: keyof Form, v: string | boolean) => setEdit((e) => e && { ...e, form: { ...e.form, [k]: v } });

  async function upload(file: File) {
    const fd = new FormData(); fd.append("file", file);
    setBusy(true); const r = await fetch("/api/upload", { method: "POST", body: fd }); const d = await r.json(); setBusy(false);
    if (!r.ok) return setErr(d.error); upd("image", d.url);
  }
  async function save(e: React.FormEvent) {
    e.preventDefault(); if (!edit) return; setBusy(true); setErr("");
    const { form: f } = edit;
    const r = await fetch(edit.id ? `/api/products/${edit.id}` : "/api/products", {
      method: edit.id ? "PUT" : "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...f, image: f.image || null }),
    });
    const d = await r.json(); setBusy(false);
    if (!r.ok) return setErr(d.error);
    toast(edit.id ? "Product updated" : "Product added"); setEdit(null); load();
  }
  async function del(p: P) {
    if (!confirm(`Delete "${p.title}"? Past orders keep their record.`)) return;
    const r = await fetch(`/api/products/${p.id}`, { method: "DELETE" });
    if (r.ok) { toast("Product deleted"); load(); } else toast((await r.json()).error, "err");
  }
  async function quickStock(p: P, stock: number) {
    await fetch(`/api/products/${p.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...p, stock, image: p.image }) }); load();
  }

  const shown = (items ?? []).filter((p) => `${p.title} ${p.code} ${p.category}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-bold text-forest">Products</h1><button onClick={() => open()} className="btn-primary"><PlusIcon /> Add product</button></div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="input sm:max-w-xs" aria-label="Search products" />

      {items === null ? <p className="py-12 text-center text-muted">Loading…</p> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[700px] text-sm">
            <thead className="border-b border-line bg-cream/60 text-left text-xs uppercase tracking-wide text-muted"><tr><th className="p-3">Product</th><th className="p-3">Category</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-line">
              {shown.map((p) => (
                <tr key={p.id} className={p.active ? "" : "opacity-55"}>
                  <td className="p-3"><div className="flex items-center gap-3"><span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-cream-2">{p.image && <Image src={p.image} alt="" fill sizes="48px" className="object-cover" />}</span><div><p className="font-semibold text-forest">{p.title}</p><p className="text-xs text-muted">{p.code}</p></div></div></td>
                  <td className="p-3">{p.category}</td>
                  <td className="p-3 whitespace-nowrap">{money(p.price)} <span className="text-xs text-muted">{p.unit}</span></td>
                  <td className="p-3"><div className="inline-flex items-center gap-1"><button className="cursor-pointer rounded border border-line px-1.5" aria-label={`Decrease stock of ${p.title}`} onClick={() => quickStock(p, Math.max(0, p.stock - 1))}>−</button><span className={`w-8 text-center font-semibold ${p.stock <= 5 ? "text-rose" : ""}`}>{p.stock}</span><button className="cursor-pointer rounded border border-line px-1.5" aria-label={`Increase stock of ${p.title}`} onClick={() => quickStock(p, p.stock + 1)}>+</button></div></td>
                  <td className="p-3"><span className={`chip ${p.active ? "bg-green/10 text-green" : "bg-ink/10 text-muted"}`}>{p.active ? "Visible" : "Hidden"}</span>{p.featured ? <span className="chip ml-1 bg-gold/25 text-forest">★</span> : null}</td>
                  <td className="p-3 text-right whitespace-nowrap"><button onClick={() => open(p)} className="btn-ghost !px-3 !py-1.5">Edit</button> <button onClick={() => del(p)} className="btn-danger !px-3 !py-1.5">Delete</button></td>
                </tr>
              ))}
              {shown.length === 0 && <tr><td colSpan={6} className="p-12 text-center text-muted">No products found.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {edit && (
        <div className="fixed inset-0 z-[60] grid place-items-end bg-forest/60 p-0 backdrop-blur-sm sm:place-items-center sm:p-4" onClick={() => setEdit(null)} role="dialog" aria-modal="true" aria-label={edit.id ? "Edit product" : "Add product"}>
          <form onSubmit={save} onClick={(e) => e.stopPropagation()} className="anim-rise max-h-[92vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-t-3xl bg-white p-6 sm:rounded-3xl">
            <h2 className="text-2xl font-bold text-forest">{edit.id ? "Edit product" : "Add product"}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="label" htmlFor="pt">Title *</label><input id="pt" required className="input" value={edit.form.title} onChange={(e) => upd("title", e.target.value)} /></div>
              <div><label className="label" htmlFor="pc">Item code *</label><input id="pc" required className="input" placeholder="e.g. GJ-002" value={edit.form.code} onChange={(e) => upd("code", e.target.value)} /></div>
              <div><label className="label" htmlFor="pcat">Category *</label><input id="pcat" required list="cats" className="input" value={edit.form.category} onChange={(e) => upd("category", e.target.value)} /><datalist id="cats">{cats.map((c) => <option key={c} value={c} />)}</datalist></div>
              <div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="pp">Price (Rs) *</label><input id="pp" required type="number" min={0} className="input" value={edit.form.price} onChange={(e) => upd("price", e.target.value)} /></div><div><label className="label" htmlFor="pu">Unit</label><input id="pu" className="input" value={edit.form.unit} onChange={(e) => upd("unit", e.target.value)} /></div></div>
              <div><label className="label" htmlFor="ps">Stock *</label><input id="ps" required type="number" min={0} className="input" value={edit.form.stock} onChange={(e) => upd("stock", e.target.value)} /></div>
              <div className="flex items-end gap-5 pb-2"><label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-green" checked={edit.form.active} onChange={(e) => upd("active", e.target.checked)} /> Visible in shop</label><label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-green" checked={edit.form.featured} onChange={(e) => upd("featured", e.target.checked)} /> Bestseller</label></div>
            </div>
            <div><label className="label" htmlFor="pd">Description</label><textarea id="pd" rows={3} className="input" value={edit.form.description} onChange={(e) => upd("description", e.target.value)} /></div>
            <div>
              <span className="label">Image</span>
              <div className="flex items-center gap-4">
                <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-cream-2">{edit.form.image && <Image src={edit.form.image} alt="Preview" fill sizes="80px" className="object-cover" />}</span>
                <div className="flex-1"><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} className="block w-full text-sm file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-cream-2 file:px-4 file:py-2 file:font-semibold file:text-forest" /><p className="mt-1 text-xs text-muted">JPG, PNG or WebP, up to 3 MB.</p></div>
              </div>
            </div>
            {err && <p role="alert" className="rounded-xl bg-rose/10 p-3 text-sm font-medium text-rose">{err}</p>}
            <div className="flex justify-end gap-3 pt-2"><button type="button" onClick={() => setEdit(null)} className="btn-ghost">Cancel</button><button className="btn-primary" disabled={busy}>{busy ? "Saving…" : "Save product"}</button></div>
          </form>
        </div>
      )}
    </div>
  );
}
