import Link from "next/link";
import Image from "next/image";
import { listProducts } from "@/lib/products";
import ProductCard from "@/components/ProductCard";
import { GiftIcon, LeafIcon, StarIcon, TruckIcon } from "@/components/Icons";
import { DELIVERY_FEE, FREE_DELIVERY_OVER, money, SHOP } from "@/lib/shop";

export const dynamic = "force-dynamic";

const tints = ["bg-mint text-forest", "bg-pink text-forest", "bg-gold-2/50 text-forest", "bg-cream-2 text-forest"];

export default async function Home() {
  const all = await listProducts();
  const featured = (all.filter((p) => p.featured).length ? all.filter((p) => p.featured) : all).slice(0, 4);
  const cats = [...new Set(all.map((p) => p.category))];
  const photos = all.filter((p) => p.image).slice(0, 3);
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-mint pb-20 pt-14 md:pb-28 md:pt-20">
        <div className="sprinkles absolute inset-0" aria-hidden />
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-white/60 blur-3xl" aria-hidden />
        <div className="container-x relative grid items-center gap-10 md:grid-cols-[1.05fr_1fr]">
          <div className="anim-rise text-center md:text-left">
           
            <h1 className="mt-5 text-5xl font-bold leading-[1.05] text-forest sm:text-6xl lg:text-7xl">
              Baked with <span className="italic text-green">love</span>,<br />served with a <span className="relative inline-block">smile<svg className="absolute -bottom-2 left-0 w-full text-gold" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden><path d="M2 8c40-8 90-8 196-1" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></svg></span>
            </h1>
            <p className="mx-auto mt-6 max-w-lg text-lg leading-relaxed text-forest/70 md:mx-0">
              Celebration cakes, golden bakes and traditional mithai from Sanabal Sweets &amp; Bakers — made fresh every morning and delivered to your door.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
              <Link href="/menu" className="btn-primary !px-7 !py-3.5 text-base">Order now</Link>
              <Link href="/contact" className="btn-ghost !px-7 !py-3.5 text-base">Custom cakes &amp; gift boxes</Link>
            </div>
            <dl className="mt-10 flex justify-center gap-8 md:justify-start">
              {[["100%", "Fresh daily"], ["COD", "Pay on delivery"], ["Free", `Over ${money(FREE_DELIVERY_OVER)}`]].map(([a, b]) => (
                <div key={b}><dt className="font-display text-3xl font-bold text-green">{a}</dt><dd className="text-xs font-medium text-forest/60">{b}</dd></div>
              ))}
            </dl>
          </div>

          <div className="anim-rise relative mx-auto w-full max-w-md" style={{ animationDelay: ".15s" }}>
            <div className="absolute inset-0 m-auto aspect-square w-[92%] rounded-full border-2 border-dashed border-green/30" aria-hidden />
            <div className="relative mx-auto aspect-square w-[84%] rounded-full bg-white shadow-2xl shadow-green/20 ring-8 ring-white/70">
              <Image src="/images/hero-box.webp" alt="A green Sanabal gift box filled with assorted sweets" fill priority sizes="(min-width:768px) 420px, 80vw" className="anim-float rounded-full object-contain p-6" />
            </div>
            {photos[0]?.image && <Image src={photos[0].image} alt="" width={120} height={120} className="absolute -left-2 top-4 h-24 w-24 rounded-full border-4 border-white object-cover shadow-lg sm:h-28 sm:w-28" />}
            {photos[1]?.image && <Image src={photos[1].image} alt="" width={120} height={120} className="absolute -right-2 bottom-10 h-24 w-24 rounded-full border-4 border-white object-cover shadow-lg sm:h-28 sm:w-28" />}
            <div className="absolute -bottom-2 left-2 rotate-[-6deg] rounded-2xl bg-gold-2 px-4 py-2 text-center shadow-lg"><p className="font-display text-lg font-bold leading-none text-forest">Fresh</p><p className="text-[11px] font-semibold uppercase tracking-wider text-forest/70">baked daily</p></div>
          </div>
        </div>
        <div className="scallop-top absolute inset-x-0 bottom-0" aria-hidden />
      </section>


      {/* Perks */}
      <section className="container-x grid gap-4 py-12 sm:grid-cols-3">
        {[
          [LeafIcon, "Baked fresh", "Made each morning from pure butter, khoya and dry fruits.", "bg-mint"],
          [TruckIcon, "Home delivery", `${money(DELIVERY_FEE)} flat, free above ${money(FREE_DELIVERY_OVER)}.`, "bg-pink"],
          [GiftIcon, "Gifting made easy", "Beautiful boxes for Eid, weddings and birthdays.", "bg-gold-2/40"],
        ].map(([Icon, t, d, bg]) => {
          const I = Icon as typeof LeafIcon;
          return (
            <div key={t as string} className="flex items-center gap-4 rounded-3xl border-2 border-line bg-white p-5">
              <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-full text-forest ${bg as string}`}><I /></span>
              <div><h3 className="text-lg font-bold text-forest">{t as string}</h3><p className="mt-0.5 text-sm text-muted">{d as string}</p></div>
            </div>
          );
        })}
      </section>

     
      {/* Categories */}
      {cats.length > 0 && (
        <section className="container-x py-12">
          <h2 className="text-center text-4xl font-bold text-forest sm:text-5xl">Pick your treat</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {cats.map((c, i) => {
              const img = all.find((p) => p.category === c && p.image)?.image;
              return (
                <Link key={c} href={`/menu?category=${encodeURIComponent(c)}`} className={`group relative flex h-48 items-center overflow-hidden rounded-[32px] p-7 ${tints[i % tints.length]}`}>
                  <div className="relative z-10"><h3 className="text-3xl font-bold">{c}</h3><p className="mt-1 text-sm font-medium opacity-70">{all.filter((p) => p.category === c).length} treats</p><span className="mt-4 inline-flex rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-green shadow-sm transition group-hover:bg-green group-hover:text-white">Explore →</span></div>
                  {img && <Image src={img} alt="" width={240} height={240} className="absolute -right-8 top-1/2 h-52 w-52 -translate-y-1/2 rounded-full border-8 border-white/80 object-cover shadow-xl transition duration-500 group-hover:rotate-6 group-hover:scale-105" />}
                </Link>
              );
            })}
          </div>
        </section>
      )}

     
      {/* CTA */}
      <section className="container-x pt-8">
        <div className="relative overflow-hidden rounded-[36px] bg-green px-6 py-14 text-center text-white sm:px-12">
          <div className="sprinkles absolute inset-0 opacity-30" aria-hidden />
          <div className="relative">
            <p className="font-display text-lg italic text-gold-2">Planning a celebration?</p>
            <h2 className="mt-1 text-4xl font-bold sm:text-5xl">Let us bake it special</h2>
            <p className="mx-auto mt-3 max-w-xl text-white/80">Weddings, Eid, birthdays or office parties — call or WhatsApp us for custom cakes, gift boxes and bulk pricing.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <a href={`https://wa.me/${SHOP.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn-gold !px-7 !py-3">Chat on WhatsApp</a>
              <a href={`tel:${SHOP.phone.replace(/\s/g, "")}`} className="btn !px-7 !py-3 border border-white/40 text-white hover:bg-white/10">Call {SHOP.phone}</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
