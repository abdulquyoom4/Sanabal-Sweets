"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useShop } from "@/components/Providers";
import { DELIVERY_FEE, FREE_DELIVERY_OVER, deliveryFor, money } from "@/lib/shop";
import { MinusIcon, PlusIcon, TrashIcon } from "@/components/Icons";

export default function CartPage() {
  const { lines, setQty, remove, subtotal } = useShop();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="container-x py-20 text-center text-muted">Loading your cart…</div>;

  if (lines.length === 0) return (
    <div className="container-x py-20 text-center">
      <p className="text-6xl">🛒</p>
      <h1 className="mt-4 text-3xl font-bold text-forest">Your cart is empty</h1>
      <p className="mt-2 text-muted">Looks like you haven&apos;t added any sweets yet.</p>
      <Link href="/menu" className="btn-primary mt-6 !px-8 !py-3">Browse the menu</Link>
    </div>
  );

  const fee = deliveryFor(subtotal);
  const toFree = FREE_DELIVERY_OVER - subtotal;
  return (
    <div className="container-x py-10">
      <h1 className="text-3xl font-bold text-forest sm:text-4xl">Your cart</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <ul className="space-y-3">
          {lines.map((l) => (
            <li key={l.id} className="card flex gap-4 p-3 sm:p-4">
              <Link href={`/menu/${l.id}`} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-cream-2 sm:h-28 sm:w-28">
                {l.image && <Image src={l.image} alt={l.title} fill sizes="112px" className="object-cover" />}
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0"><h2 className="truncate font-display text-lg font-bold text-forest">{l.title}</h2><p className="text-sm text-muted">{money(l.price)} {l.unit}</p></div>
                  <button onClick={() => remove(l.id)} className="cursor-pointer rounded-full p-2 text-muted hover:bg-rose/10 hover:text-rose" aria-label={`Remove ${l.title}`}><TrashIcon /></button>
                </div>
                <div className="mt-auto flex items-center justify-between pt-2">
                  <div className="inline-flex items-center rounded-full border border-line">
                    <button onClick={() => setQty(l.id, l.quantity - 1)} disabled={l.quantity <= 1} className="cursor-pointer p-2 text-green disabled:opacity-30" aria-label="Decrease"><MinusIcon /></button>
                    <span className="w-8 text-center text-sm font-semibold">{l.quantity}</span>
                    <button onClick={() => setQty(l.id, l.quantity + 1)} disabled={l.quantity >= l.stock} className="cursor-pointer p-2 text-green disabled:opacity-30" aria-label="Increase"><PlusIcon /></button>
                  </div>
                  <p className="text-lg font-bold text-forest">{money(l.price * l.quantity)}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="card h-fit p-6 lg:sticky lg:top-24">
          <h2 className="text-xl font-bold text-forest">Order summary</h2>
          {toFree > 0 ? (
            <div className="mt-4 rounded-xl bg-cream-2 p-3 text-sm">
              Add <b>{money(toFree)}</b> more for free delivery
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-gold transition-all" style={{ width: `${Math.min(100, (subtotal / FREE_DELIVERY_OVER) * 100)}%` }} /></div>
            </div>
          ) : <p className="mt-4 rounded-xl bg-green/10 p-3 text-sm font-medium text-green">🎉 You&apos;ve unlocked free delivery!</p>}
          <dl className="mt-5 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{money(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{fee === 0 ? "Free" : money(DELIVERY_FEE)}</dd></div>
            <div className="flex justify-between border-t border-line pt-3 text-lg font-bold text-forest"><dt>Total</dt><dd>{money(subtotal + fee)}</dd></div>
          </dl>
          <Link href="/checkout" className="btn-primary mt-6 w-full !py-3 text-base">Proceed to checkout</Link>
          <Link href="/menu" className="mt-3 block text-center text-sm font-medium text-green hover:underline">Continue shopping</Link>
        </aside>
      </div>
    </div>
  );
}
