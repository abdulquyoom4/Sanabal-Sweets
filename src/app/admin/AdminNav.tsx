"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { CloseIcon, MenuIcon } from "@/components/Icons";

const items = [
  { href: "/admin", label: "Dashboard", icon: "▦" },
  { href: "/admin/orders", label: "Orders", icon: "🧾", badge: "pending" },
  { href: "/admin/products", label: "Products", icon: "🍬" },
  { href: "/admin/messages", label: "Messages", icon: "✉️", badge: "unread" },
];

export default function AdminNav({ name, pending, unread }: { name: string; pending: number; unread: number }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const badges: Record<string, number> = { pending, unread };
  const is = (h: string) => (h === "/admin" ? path === h : path.startsWith(h));

  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); router.push("/"); router.refresh(); }

  const nav = (
    <nav className="flex flex-1 flex-col gap-1 p-3" aria-label="Admin">
      {items.map((i) => (
        <Link key={i.href} href={i.href} onClick={() => setOpen(false)} aria-current={is(i.href) ? "page" : undefined}
          className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${is(i.href) ? "bg-gold text-forest" : "text-white/75 hover:bg-white/10 hover:text-white"}`}>
          <span aria-hidden className="w-5 text-center">{i.icon}</span>{i.label}
          {i.badge && badges[i.badge] > 0 && <span className="ml-auto rounded-full bg-rose px-2 py-0.5 text-xs font-bold text-white">{badges[i.badge]}</span>}
        </Link>
      ))}
      <div className="mt-auto space-y-1 border-t border-white/10 pt-3">
        <Link href="/" className="block rounded-xl px-3.5 py-2.5 text-sm text-white/70 hover:bg-white/10 hover:text-white">↗ View storefront</Link>
        <button onClick={logout} className="w-full cursor-pointer rounded-xl px-3.5 py-2.5 text-left text-sm text-white/70 hover:bg-white/10 hover:text-white">Log out ({name.split(" ")[0]})</button>
      </div>
    </nav>
  );

  return (
    <>
      <header className="sticky top-0 z-40 flex items-center justify-between bg-forest px-4 py-3 text-white lg:hidden">
        <span className="font-display text-lg font-bold">Sanabal <span className="text-gold-2">Admin</span></span>
        <button onClick={() => setOpen(!open)} className="cursor-pointer p-1" aria-label="Toggle menu" aria-expanded={open}>{open ? <CloseIcon className="h-6 w-6" /> : <MenuIcon />}</button>
      </header>
      {open && <div className="fixed inset-0 top-[52px] z-30 flex flex-col bg-forest lg:hidden">{nav}</div>}
      <aside className="sticky top-0 hidden h-screen flex-col bg-forest lg:flex">
        <div className="flex items-center gap-2.5 p-5">
          <Image src="/images/logo.webp" alt="" width={40} height={40} className="h-10 w-10 rounded-full object-cover ring-2 ring-gold" />
          <div><p className="font-display font-bold leading-tight text-white">Sanabal</p><p className="text-xs text-gold-2">Admin panel</p></div>
        </div>
        {nav}
      </aside>
    </>
  );
}
