"use client";
import { useCallback, useEffect, useState } from "react";
import { useShop } from "@/components/Providers";

type Msg = { id: number; name: string; email: string; message: string; is_read: number; created_at: string };
export default function MessagesClient() {
  const { toast } = useShop();
  const [msgs, setMsgs] = useState<Msg[] | null>(null);
  const load = useCallback(async () => { const r = await fetch("/api/contact"); if (r.ok) setMsgs((await r.json()).messages); }, []);
  useEffect(() => { load(); }, [load]);

  async function toggle(m: Msg) {
    await fetch(`/api/messages/${m.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ is_read: !m.is_read }) });
    load();
  }
  async function del(m: Msg) {
    if (!confirm("Delete this message?")) return;
    await fetch(`/api/messages/${m.id}`, { method: "DELETE" }); toast("Message deleted"); load();
  }
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold text-forest">Messages</h1>
      {msgs === null ? <p className="py-12 text-center text-muted">Loading…</p> : msgs.length === 0 ? <div className="card p-12 text-center text-muted">No messages yet.</div> : (
        <ul className="space-y-3">{msgs.map((m) => (
          <li key={m.id} className={`card p-5 ${m.is_read ? "" : "border-l-4 border-l-gold"}`}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div><p className="font-bold text-forest">{m.name} {!m.is_read && <span className="chip ml-1 bg-gold/25 text-forest">New</span>}</p>
                <a href={`mailto:${m.email}`} className="text-sm text-green hover:underline">{m.email}</a></div>
              <p className="text-xs text-muted">{new Date(m.created_at).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" })}</p>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">{m.message}</p>
            <div className="mt-4 flex gap-2">
              <a href={`mailto:${m.email}?subject=Re: your message to Sanabal Sweets`} className="btn-primary !py-1.5">Reply</a>
              <button onClick={() => toggle(m)} className="btn-ghost !py-1.5">{m.is_read ? "Mark unread" : "Mark read"}</button>
              <button onClick={() => del(m)} className="btn-danger !py-1.5">Delete</button>
            </div>
          </li>
        ))}</ul>
      )}
    </div>
  );
}
