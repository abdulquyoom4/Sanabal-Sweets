import Link from "next/link";
import Image from "next/image";
import { SHOP } from "@/lib/shop";
import { ClockIcon, PhoneIcon, PinIcon } from "./Icons";

export default function Footer() {
  return (
    <footer className="relative mt-28 bg-forest text-white/80">
      <svg className="absolute inset-x-0 -top-[1px] block h-6 w-full -translate-y-full text-forest" viewBox="0 0 1440 24" preserveAspectRatio="none" aria-hidden>
        <path fill="currentColor" d="M0 24V12c60 12 120 12 180 0s120-12 180 0 120 12 180 0 120-12 180 0 120 12 180 0 120-12 180 0 120 12 180 0 120-12 180 0v12z" />
      </svg>
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.2fr_1fr_1.2fr]">
        <div>
          <div className="flex items-center gap-3">
            <Image src="/images/logo.webp" alt="" width={56} height={56} className="h-14 w-14 rounded-full object-cover ring-2 ring-gold-2" />
            <div><p className="font-display text-2xl font-bold italic text-white">Sanabal Sweets</p><p className="text-xs font-semibold uppercase tracking-[.25em] text-gold-2">&amp; Bakers</p></div>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed">Warm from the oven, sweet from the heart. Fresh cakes, mithai and bakery treats for every celebration, big or small.</p>
        </div>
        <div>
          <h3 className="font-display text-lg text-white">Explore</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {[["/menu", "Our menu"], ["/cart", "Your cart"], ["/track", "Track an order"], ["/contact", "Contact us"], ["/login", "Log in"]].map(([h, l]) => (
              <li key={h}><Link href={h} className="transition hover:text-gold-2">{l}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-display text-lg text-white">Visit our bakery</h3>
          <ul className="mt-3 space-y-2.5 text-sm">
            <li className="flex gap-2.5"><PinIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-2" /><a href={SHOP.mapUrl} target="_blank" rel="noopener noreferrer" className="hover:text-gold-2">{SHOP.address}</a></li>
            <li className="flex gap-2.5"><PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-2" /><a href={`tel:${SHOP.phone.replace(/\s/g, "")}`} className="hover:text-gold-2">{SHOP.phone}</a></li>
            <li className="flex gap-2.5"><ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-2" />{SHOP.hours}</li>
          </ul>
          <a href={SHOP.mapUrl} target="_blank" rel="noopener noreferrer" className="mt-4 block overflow-hidden rounded-2xl ring-1 ring-white/15 transition hover:ring-gold-2">
            <Image src="/images/map.webp" alt="Map showing the Sanabal Sweets shop" width={400} height={140} className="h-28 w-full object-cover" />
          </a>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-white/50">© {new Date().getFullYear()} Sanabal Sweets &amp; Bakers. All rights reserved.</div>
    </footer>
  );
}
