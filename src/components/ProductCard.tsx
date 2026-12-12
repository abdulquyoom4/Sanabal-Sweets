"use client";
import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/lib/serialize";
import { money } from "@/lib/shop";
import { useShop } from "./Providers";
import { PlusIcon } from "./Icons";

export default function ProductCard({ p, priority = false }: { p: Product; priority?: boolean }) {
  const { add, lines } = useShop();
  const out = p.stock <= 0;
  const inCart = lines.find((l) => l.id === p.id)?.quantity ?? 0;
  const atMax = inCart >= p.stock;
  return (
    <article className="group flex flex-col rounded-[28px] border-2 border-line bg-white p-2.5 transition duration-300 hover:-translate-y-1.5 hover:border-green/40 hover:shadow-xl hover:shadow-green/10">
      <Link href={`/menu/${p.id}`} className="relative block aspect-square overflow-hidden rounded-[22px] bg-gradient-to-br from-mint to-cream-2" aria-label={`View ${p.title}`}>
        {p.image ? (
          <Image src={p.image} alt={p.title} fill sizes="(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw" priority={priority}
            className={`object-cover transition duration-500 group-hover:scale-105 ${out ? "grayscale opacity-60" : ""}`} />
        ) : <div className="grid h-full place-items-center text-5xl">🧁</div>}
        {out && <span className="chip absolute left-3 top-3 bg-ink text-white">Sold out</span>}
        {!out && p.stock <= 5 && <span className="chip absolute left-3 top-3 bg-rose text-white">Only {p.stock} left</span>}
        {!out && p.featured === 1 && p.stock > 5 && <span className="chip absolute left-3 top-3 bg-gold-2 text-forest shadow">★ Bestseller</span>}
        <span className="absolute bottom-3 right-3 rounded-full bg-white/95 px-3 py-1 text-sm font-bold text-green shadow">{money(p.price)}</span>
      </Link>
      <div className="flex flex-1 flex-col px-2.5 pb-2 pt-3.5">
        <p className="text-[11px] font-bold uppercase tracking-[.18em] text-green-2">{p.category}</p>
        <h3 className="mt-1 text-xl font-bold leading-snug text-forest"><Link href={`/menu/${p.id}`} className="hover:text-green">{p.title}</Link></h3>
        <p className="mt-1 line-clamp-2 flex-1 text-sm text-muted">{p.description}</p>
        <div className="mt-4 flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted">{p.unit}</span>
          <button disabled={out || atMax} onClick={() => add({ id: p.id, title: p.title, price: p.price, unit: p.unit, image: p.image, stock: p.stock })}
            className="btn-primary !px-4 !py-2" aria-label={`Add ${p.title} to cart`}>
            <PlusIcon /> {atMax && !out ? "Max" : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
}
