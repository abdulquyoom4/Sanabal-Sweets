"use client";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const sp = useSearchParams();
  const [f, setF] = useState({ fullname: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const login = mode === "login";

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    const r = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return setErr(d.error || "Something went wrong");
    const next = sp.get("next");
    router.push(next && next.startsWith("/") && !next.startsWith("//") ? next : d.user.role === "admin" ? "/admin" : "/menu");
    router.refresh();
  }
  return (
    <div className="container-x grid min-h-[70vh] place-items-center py-12">
      <div className="card w-full max-w-md p-8">
        <Image src="/images/logo.webp" alt="" width={64} height={64} className="mx-auto h-16 w-16 rounded-full object-cover ring-2 ring-gold" />
        <h1 className="mt-4 text-center text-3xl font-bold text-forest">{login ? "Welcome back" : "Create your account"}</h1>
        <p className="mt-1 text-center text-sm text-muted">{login ? "Log in to view your orders." : "Faster checkout and order history."}</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          {!login && <div><label className="label" htmlFor="fn">Full name</label><input id="fn" required autoComplete="name" className="input" value={f.fullname} onChange={(e) => setF({ ...f, fullname: e.target.value })} /></div>}
          <div><label className="label" htmlFor="em">Email</label><input id="em" required type="email" autoComplete="email" className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
          <div><label className="label" htmlFor="pw">Password</label><input id="pw" required type="password" minLength={login ? 1 : 8} autoComplete={login ? "current-password" : "new-password"} className="input" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />{!login && <p className="mt-1 text-xs text-muted">At least 8 characters.</p>}</div>
          {err && <p role="alert" className="rounded-xl bg-rose/10 p-3 text-sm font-medium text-rose">{err}</p>}
          <button className="btn-primary w-full !py-3" disabled={busy}>{busy ? "Please wait…" : login ? "Log in" : "Create account"}</button>
        </form>
        <p className="mt-5 text-center text-sm text-muted">{login ? "New here? " : "Already have an account? "}<Link href={login ? "/signup" : "/login"} className="font-semibold text-green hover:underline">{login ? "Create an account" : "Log in"}</Link></p>
      </div>
    </div>
  );
}
