import { isValidObjectId } from "mongoose";
import { connect, Item } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getProduct, productSchema, toItemFields } from "@/lib/products";
import { ok, fail, handleError } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_: Request, { params }: Ctx) {
  const p = await getProduct((await params).id);
  return p && p.active ? ok({ product: p }) : fail("Product not found", 404);
}

export async function PUT(req: Request, { params }: Ctx) {
  try {
    if (!(await requireAdmin())) return fail("Admin access only", 403);
    const id = (await params).id;
    if (!isValidObjectId(id)) return fail("Product not found", 404);
    const p = productSchema.parse(await req.json());
    await connect();
    const r = await Item.findByIdAndUpdate(id, toItemFields(p), { runValidators: true });
    return r ? ok({ ok: true }) : fail("Product not found", 404);
  } catch (e) { return handleError(e); }
}

export async function DELETE(_: Request, { params }: Ctx) {
  try {
    if (!(await requireAdmin())) return fail("Admin access only", 403);
    const id = (await params).id;
    if (!isValidObjectId(id)) return fail("Product not found", 404);
    await connect();
    const r = await Item.findByIdAndDelete(id);
    return r ? ok({ ok: true }) : fail("Product not found", 404);
  } catch (e) { return handleError(e); }
}
