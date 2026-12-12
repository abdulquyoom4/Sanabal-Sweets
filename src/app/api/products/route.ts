import { connect, Item } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { listProducts, productSchema, toItemFields } from "@/lib/products";
import { ok, fail, handleError } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const all = new URL(req.url).searchParams.get("all") === "1" && !!(await requireAdmin());
    return ok({ products: await listProducts({ all }) });
  } catch (e) { return handleError(e); }
}

export async function POST(req: Request) {
  try {
    if (!(await requireAdmin())) return fail("Admin access only", 403);
    const p = productSchema.parse(await req.json());
    await connect();
    const d = await Item.create(toItemFields(p));
    return ok({ id: String(d._id) }, 201);
  } catch (e) { return handleError(e); }
}
