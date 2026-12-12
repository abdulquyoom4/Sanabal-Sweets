import { z } from "zod";
import { connect, Contact, type ContactDoc } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { toMessage } from "@/lib/serialize";
import { ok, fail, handleError, rateLimit, ipOf } from "@/lib/api";

export const dynamic = "force-dynamic";
const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.string().trim().email("Enter a valid email"),
  message: z.string().trim().min(5, "Message is too short").max(1500),
});

export async function POST(req: Request) {
  try {
    rateLimit("contact:" + ipOf(req), 5, 60_000);
    const m = schema.parse(await req.json());
    await connect();
    await Contact.create(m);
    return ok({ ok: true }, 201);
  } catch (e) { return handleError(e); }
}
export async function GET() {
  try {
    if (!(await requireAdmin())) return fail("Admin access only", 403);
    await connect();
    const docs = await Contact.find().sort({ _id: -1 }).lean<ContactDoc[]>();
    return ok({ messages: docs.map(toMessage) });
  } catch (e) { return handleError(e); }
}
