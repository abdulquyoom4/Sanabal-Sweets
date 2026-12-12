import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { isValidObjectId } from "mongoose";
import { connect, User } from "./db";

// Same cookie name, payload and 1-day expiry as the original Express backend.
const COOKIE = "jwt";
const MAX_AGE = 60 * 60 * 24;

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s) {
    if (process.env.NODE_ENV === "production") throw new Error("JWT_SECRET must be set");
    return new TextEncoder().encode("dev-only-insecure-secret-change-me");
  }
  return new TextEncoder().encode(s);
}

export type SessionUser = { id: string; fullname: string; email: string; role: "user" | "admin" };

export async function createSession(user: { id: string; role: string; email: string }) {
  const token = await new SignJWT({ id: user.id, role: user.role, email: user.email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).set(COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
}

/** Verifies the token, then re-reads the user so role changes/deletions apply immediately. */
export async function getUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    const id = String(payload.id ?? "");
    if (!isValidObjectId(id)) return null;
    await connect();
    const u = await User.findById(id).select("fullname email role").lean();
    return u ? { id: String(u._id), fullname: u.fullname, email: u.email, role: u.role as "user" | "admin" } : null;
  } catch {
    return null;
  }
}

export async function requireAdmin(): Promise<SessionUser | null> {
  const u = await getUser();
  return u && u.role === "admin" ? u : null;
}
