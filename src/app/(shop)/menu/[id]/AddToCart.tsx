"use client";
import { useState } from "react";
import Link from "next/link";
import { useShop, type CartLine } from "@/components/Providers";
import { MinusIcon, PlusIcon } from "@/components/Icons";

export default function AddToCart({ p }: { p: Omit<CartLine, "quantity"> }) {
  const { add, lines } = useShop();
  const [q, setQ] = useState(1);
  const inCart = lines.find((l) => l.id === p.id)?.quantity ?? 0;
  if (p.stock <= 0) return <p className="mt-6 rounded-xl bg-ink/5 p-4 text-center font-semibold text-muted">Currently sold out</p>;
  const max = Math.max(0, p.stock - inCart);
  return (
    <div className="mt-8 flex flex-wrap items-center gap-4">
      <div className="inline-flex items-center rounded-full border border-line bg-white">
        <button onClick={() => setQ((x) => Math.max(1, x - 1))} className="cursor-pointer p-3 text-green" aria-label="Decrease quantity"><MinusIcon /></button>
        <span className="w-10 text-center font-semibold" aria-live="polite">{q}</span>
        <button onClick={() => setQ((x) => Math.min(Math.max(max, 1), x + 1))} className="cursor-pointer p-3 text-green" aria-label="Increase quantity"><PlusIcon /></button>
      </div>
      <button disabled={max === 0} onClick={() => { add(p, Math.min(q, max)); setQ(1); }} className="btn-primary !px-8 !py-3 text-base">{max === 0 ? "Max in cart" : "Add to cart"}</button>
      {inCart > 0 && <Link href="/cart" className="text-sm font-semibold text-green underline">{inCart} in cart · View cart</Link>}
    </div>
  );
}
