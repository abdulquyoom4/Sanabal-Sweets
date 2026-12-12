import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProduct, listProducts } from "@/lib/products";
import ProductCard from "@/components/ProductCard";
import AddToCart from "./AddToCart";
import { money } from "@/lib/shop";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).id);
  return p ? { title: p.title, description: p.description } : {};
}

export default async function ProductPage({ params }: Props) {
  const p = await getProduct((await params).id);
  if (!p || !p.active) notFound();
  const related = (await listProducts()).filter((x) => x.id !== p.id && x.category === p.category).slice(0, 4);
  return (
    <div className="container-x py-8">
      <nav className="text-sm text-muted" aria-label="Breadcrumb">
        <Link href="/menu" className="hover:text-green">Menu</Link> <span aria-hidden>/</span> <Link href={`/menu?category=${encodeURIComponent(p.category)}`} className="hover:text-green">{p.category}</Link> <span aria-hidden>/</span> <span className="text-ink">{p.title}</span>
      </nav>
      <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-12">
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-cream-2 shadow-lg shadow-forest/10">
          {p.image && <Image src={p.image} alt={p.title} fill priority sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />}
        </div>
        <div className="flex flex-col justify-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-gold">{p.category}</p>
          <h1 className="mt-2 text-4xl font-bold text-forest sm:text-5xl">{p.title}</h1>
          <p className="mt-4 text-3xl font-bold text-green">{money(p.price)} <span className="text-base font-normal text-muted">{p.unit}</span></p>
          <p className="mt-5 text-lg leading-relaxed text-muted">{p.description || "Freshly prepared at our shop every morning."}</p>
          <ul className="mt-5 space-y-1.5 text-sm text-ink/80">
            <li>✓ Made fresh daily</li><li>✓ Pay cash on delivery</li><li>✓ Item code: {p.code}</li>
          </ul>
          <AddToCart p={{ id: p.id, title: p.title, price: p.price, unit: p.unit, image: p.image, stock: p.stock }} />
        </div>
      </div>
      {related.length > 0 && (<section className="mt-16"><h2 className="text-2xl font-bold text-forest">You may also like</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div></section>)}
    </div>
  );
}
