import { requireAdmin } from "@/lib/auth";
import { getStats } from "@/lib/stats";
import { ok, fail } from "@/lib/api";
export const dynamic = "force-dynamic";
export async function GET() {
  if (!(await requireAdmin())) return fail("Admin access only", 403);
  return ok(await getStats());
}
