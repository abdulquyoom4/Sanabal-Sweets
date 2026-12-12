import { isValidObjectId } from "mongoose";
import { connect, ImageDoc } from "@/lib/db";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;
  if (!isValidObjectId(id)) return new Response("Not found", { status: 404 });
  await connect();
  const d = await ImageDoc.findById(id).lean<{ data: { buffer: Uint8Array } | Buffer; contentType: string }>();
  if (!d) return new Response("Not found", { status: 404 });
  const bytes = Buffer.isBuffer(d.data) ? d.data : Buffer.from((d.data as { buffer: Uint8Array }).buffer);
  return new Response(new Uint8Array(bytes), {
    headers: { "Content-Type": d.contentType, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
  });
}
