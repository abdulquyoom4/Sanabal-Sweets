import { connect, ImageDoc } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { ok, fail, handleError } from "@/lib/api";

const TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX = 3 * 1024 * 1024;

// Photos are stored in MongoDB (served by /api/images/[id]) so uploads also work on Vercel,
// where the server's disk is read-only.
export async function POST(req: Request) {
  try {
    if (!(await requireAdmin())) return fail("Admin access only", 403);
    const file = (await req.formData()).get("file");
    if (!(file instanceof File)) return fail("No file uploaded");
    if (!TYPES.has(file.type)) return fail("Only JPG, PNG or WebP images are allowed");
    if (file.size > MAX) return fail("Image must be under 3 MB");
    const buf = Buffer.from(await file.arrayBuffer());
    const sig = buf.subarray(0, 12);
    const isJpg = sig[0] === 0xff && sig[1] === 0xd8;
    const isPng = sig.subarray(0, 4).toString("hex") === "89504e47";
    const isWebp = sig.subarray(0, 4).toString() === "RIFF" && sig.subarray(8, 12).toString() === "WEBP";
    if (!(isJpg || isPng || isWebp)) return fail("File content is not a valid image");
    await connect();
    const d = await ImageDoc.create({ data: buf, contentType: file.type });
    return ok({ url: `/api/images/${d._id}` }, 201);
  } catch (e) { return handleError(e); }
}
