import { isValidObjectId } from "mongoose";
import { connect, Contact } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { ok, fail, handleError } from "@/lib/api";
type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    if (!(await requireAdmin())) return fail("Admin access only", 403);
    const id = (await params).id;
    if (!isValidObjectId(id)) return fail("Message not found", 404);
    const { is_read } = await req.json().catch(() => ({ is_read: true }));
    await connect();
    await Contact.updateOne({ _id: id }, { $set: { isRead: !!is_read } });
    return ok({ ok: true });
  } catch (e) { return handleError(e); }
}
export async function DELETE(_: Request, { params }: Ctx) {
  try {
    if (!(await requireAdmin())) return fail("Admin access only", 403);
    const id = (await params).id;
    if (!isValidObjectId(id)) return fail("Message not found", 404);
    await connect();
    await Contact.deleteOne({ _id: id });
    return ok({ ok: true });
  } catch (e) { return handleError(e); }
}
