"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useShop } from "./Providers";
import { CartIcon, CloseIcon, MenuIcon, UserIcon } from "./Icons";

type U = { fullname: string; role: string } | null;
const links = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Our Menu" },
  { href: "/track", label: "Track Order" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar({ user }: { user: U }) {
  const path = usePathname();
  const router = useRouter();
  const { count } = useShop();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    setMounted(true);
    const f = () => setScrolled(window.scrollY > 8);
    f(); window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/"); router.refresh();
  }
  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));

  return (
    <header className="sticky top-0 z-50">
      <div className={`relative z-10 transition ${scrolled ? "bg-cream/95 shadow-sm backdrop-blur" : "bg-cream"}`}>
        <div className="container-x flex h-[72px] items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3" aria-label="Sanabal Sweets home">
            <Image src="/images/logo.webp" alt="" width={48} height={48} className="h-12 w-12 rounded-full object-cover ring-2 ring-green ring-offset-2 ring-offset-cream" priority />
            <span className="leading-none">
              <span className="block font-display text-2xl font-bold italic text-forest">Sanabal</span>
              <span className="block text-[11px] font-semibold uppercase tracking-[.25em] text-green">Sweets &amp; Bakers</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {links.map((l) => (
              <Link key={l.href} href={l.href} aria-current={active(l.href) ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${active(l.href) ? "bg-mint text-green" : "text-forest/75 hover:bg-cream-2 hover:text-forest"}`}>
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <div className="hidden items-center gap-1 md:flex">
                {user.role === "admin" && <Link href="/admin" className="rounded-full bg-gold px-3.5 py-1.5 text-sm font-semibold text-forest hover:bg-gold-2">Admin</Link>}
                <Link href="/account" className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-forest/80 hover:text-forest"><UserIcon className="h-4 w-4" />{user.fullname.split(" ")[0]}</Link>
                <button onClick={logout} className="cursor-pointer rounded-full px-3 py-2 text-sm text-muted hover:text-forest">Log out</button>
              </div>
            ) : (
              <Link href="/login" className="hidden rounded-full px-3.5 py-2 text-sm font-semibold text-forest/80 hover:text-forest md:block">Log in</Link>
            )}
            <Link href="/cart" className="relative flex items-center gap-2 rounded-full bg-green px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-forest" aria-label={`Cart, ${mounted ? count : 0} items`}>
              <CartIcon /><span className="hidden sm:inline">Cart</span>
              {mounted && count > 0 && <span className="anim-pop grid h-5 min-w-5 place-items-center rounded-full bg-gold-2 px-1 text-[11px] font-bold text-forest">{count}</span>}
            </Link>
            <button className="cursor-pointer rounded-full p-2 text-forest md:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Toggle menu">
              {open ? <CloseIcon className="h-6 w-6" /> : <MenuIcon />}
            </button>
          </div>
        </div>

        {open && (
          <div className="anim-rise border-t border-line bg-cream md:hidden">
            <nav className="container-x flex flex-col py-3" aria-label="Mobile">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className={`rounded-xl px-3 py-3 text-base font-semibold ${active(l.href) ? "bg-mint text-green" : "text-forest/80"}`}>{l.label}</Link>
              ))}
              <div className="my-2 border-t border-line" />
              {user ? (<>
                {user.role === "admin" && <Link href="/admin" className="rounded-xl px-3 py-3 font-semibold text-gold">Admin panel</Link>}
                <Link href="/account" className="rounded-xl px-3 py-3 text-forest/80">My orders</Link>
                <button onClick={logout} className="cursor-pointer rounded-xl px-3 py-3 text-left text-muted">Log out</button>
              </>) : (<>
                <Link href="/login" className="rounded-xl px-3 py-3 text-forest/80">Log in</Link>
                <Link href="/signup" className="rounded-xl px-3 py-3 font-semibold text-green">Create account</Link>
              </>)}
            </nav>
          </div>
        )}
      </div>
     
    </header>
  );
}
