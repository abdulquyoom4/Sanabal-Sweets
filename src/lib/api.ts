import "server-only";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { requireAdmin } from "./auth";

export const ok = (data: unknown, status = 200) => NextResponse.json(data, { status });
export const fail = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

export class HttpError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}

export function handleError(e: unknown) {
  if (e instanceof ZodError) return fail(e.issues[0]?.message ?? "Invalid input", 422);
  if (e instanceof SyntaxError) return fail("Invalid JSON body", 400);
  if (e instanceof HttpError) return fail(e.message, e.status);
  if ((e as { code?: number })?.code === 11000) return fail("That value already exists (duplicate item code or email)", 409);
  console.error(e);
  return fail("Something went wrong on our side", 500);
}

export function adminRoute<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A) => {
    try {
      if (!(await requireAdmin())) return fail("Admin access only", 403);
      return await fn(...args);
    } catch (e) { return handleError(e); }
  };
}

/** Basic in-memory rate limiter (per server instance). */
const hits = new Map<string, { n: number; reset: number }>();
export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || h.reset < now) { hits.set(key, { n: 1, reset: now + windowMs }); return; }
  if (++h.n > limit) throw new HttpError("Too many attempts. Please wait a moment and try again.", 429);
}
export const ipOf = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
