"use client";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Product } from "@/lib/serialize";
import ProductCard from "@/components/ProductCard";
import { SearchIcon } from "@/components/Icons";

export default function MenuClient({ products }: { products: Product[] }) {
  const sp = useSearchParams();
  const cats = useMemo(() => [...new Set(products.map((p) => p.category))].sort(), [products]);
  const [cat, setCat] = useState(sp.get("category") && cats.includes(sp.get("category")!) ? sp.get("category")! : "All");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("popular");

  const shown = useMemo(() => {
    let r = products.filter((p) => (cat === "All" || p.category === cat) && (p.title + " " + p.description).toLowerCase().includes(q.trim().toLowerCase()));
    if (sort === "low") r = [...r].sort((a, b) => a.price - b.price);
    else if (sort === "high") r = [...r].sort((a, b) => b.price - a.price);
    else if (sort === "az") r = [...r].sort((a, b) => a.title.localeCompare(b.title));
    else r = [...r].sort((a, b) => b.featured - a.featured || (a.stock <= 0 ? 1 : 0) - (b.stock <= 0 ? 1 : 0));
    return r;
  }, [products, cat, q, sort]);

  return (
    <div className="container-x py-8">
      <div className="sticky top-16 z-30 -mx-4 space-y-3 bg-cream/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Search the menu</span>
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search sweets, cakes…" className="input !pl-11" />
          </label>
          <label>
            <span className="sr-only">Sort</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="input sm:w-48">
              <option value="popular">Most popular</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="az">Name: A–Z</option>
            </select>
          </label>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]" role="tablist" aria-label="Categories">
          {["All", ...cats].map((c) => (
            <button key={c} role="tab" aria-selected={cat === c} onClick={() => setCat(c)}
              className={`shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition ${cat === c ? "border-green bg-green text-white" : "border-line bg-white text-ink hover:border-green"}`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="card mt-8 p-12 text-center"><p className="text-4xl">🔍</p><p className="mt-3 font-display text-xl font-bold text-forest">Nothing matches your search</p>
          <button onClick={() => { setQ(""); setCat("All"); }} className="btn-ghost mt-4">Clear filters</button></div>
      ) : (
        <>
          <p className="mt-4 text-sm text-muted">{shown.length} item{shown.length === 1 ? "" : "s"}</p>
          <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">{shown.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </>
      )}
    </div>
  );
}
