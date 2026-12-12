"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type CartLine = { id: string; title: string; price: number; unit: string; image: string | null; stock: number; quantity: number };
type Toast = { id: number; text: string; kind: "ok" | "err" };

type Ctx = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (l: Omit<CartLine, "quantity">, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  toast: (text: string, kind?: "ok" | "err") => void;
};
const C = createContext<Ctx | null>(null);
export const useShop = () => {
  const c = useContext(C);
  if (!c) throw new Error("useShop outside Providers");
  return c;
};

const KEY = "sanabal.cart.v2";

export default function Providers({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setLines(JSON.parse(raw)); } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch {}
  }, [lines, ready]);

  const toast = useCallback((text: string, kind: "ok" | "err" = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const add: Ctx["add"] = useCallback((l, qty = 1) => {
    setLines((cur) => {
      const ex = cur.find((x) => x.id === l.id);
      if (ex) return cur.map((x) => (x.id === l.id ? { ...x, ...l, quantity: Math.min(l.stock, x.quantity + qty) } : x));
      return [...cur, { ...l, quantity: Math.min(l.stock, qty) }];
    });
    toast(`${l.title} added to cart`);
  }, [toast]);
  const setQty = useCallback((id: string, qty: number) => setLines((c) => c.map((x) => (x.id === id ? { ...x, quantity: Math.max(1, Math.min(x.stock, qty)) } : x))), []);
  const remove = useCallback((id: string) => setLines((c) => c.filter((x) => x.id !== id)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo(() => ({
    lines, add, setQty, remove, clear, toast,
    count: lines.reduce((n, l) => n + l.quantity, 0),
    subtotal: lines.reduce((n, l) => n + l.quantity * l.price, 0),
  }), [lines, add, setQty, remove, clear, toast]);

  return (
    <C.Provider value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[100] flex flex-col items-center gap-2 px-4">
        {toasts.map((t) => (
          <div key={t.id} className={`anim-pop pointer-events-auto flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium shadow-lg ${t.kind === "ok" ? "bg-forest text-white" : "bg-rose text-white"}`}>
            <span aria-hidden>{t.kind === "ok" ? "✓" : "!"}</span>{t.text}
          </div>
        ))}
      </div>
    </C.Provider>
  );
}
