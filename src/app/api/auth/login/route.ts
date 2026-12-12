import bcrypt from "bcryptjs";
import { z } from "zod";
import { connect, User } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { ok, fail, handleError, rateLimit, ipOf } from "@/lib/api";

const schema = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1) });

export async function POST(req: Request) {
  try {
    rateLimit("login:" + ipOf(req), 10, 60_000);
    const { email, password } = schema.parse(await req.json());
    await connect();
    const u = await User.findOne({ email });
    if (!u || !(await bcrypt.compare(password, u.password))) return fail("Incorrect email or password", 401);
    await createSession({ id: String(u._id), role: u.role, email: u.email });
    return ok({ user: { fullname: u.fullname, email: u.email, role: u.role } });
  } catch (e) { return handleError(e); }
}
