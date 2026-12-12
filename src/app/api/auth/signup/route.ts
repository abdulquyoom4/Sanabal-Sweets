import bcrypt from "bcryptjs";
import { z } from "zod";
import { connect, User } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { ok, fail, handleError, rateLimit, ipOf } from "@/lib/api";

const schema = z.object({
  fullname: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
});

export async function POST(req: Request) {
  try {
    rateLimit("signup:" + ipOf(req), 10, 60_000);
    const { fullname, email, password } = schema.parse(await req.json());
    await connect();
    if (await User.exists({ email })) return fail("An account with this email already exists", 409);
    const u = await User.create({ fullname, email, password: await bcrypt.hash(password, 10) });
    await createSession({ id: String(u._id), role: "user", email });
    return ok({ user: { fullname, email, role: "user" } }, 201);
  } catch (e) { return handleError(e); }
}
