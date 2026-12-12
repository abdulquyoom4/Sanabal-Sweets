import "server-only";
import { z } from "zod";
import { isValidObjectId } from "mongoose";
import { connect, Item, type ItemDoc } from "./db";
import { toProduct, type Product } from "./serialize";

export const productSchema = z.object({
  code: z.string().trim().min(2, "Item code is required").max(30),
  title: z.string().trim().min(2, "Title is required").max(80),
  description: z.string().trim().max(500).default(""),
  price: z.coerce.number().int("Price must be a whole number").min(0).max(10_000_000),
  unit: z.string().trim().min(1).max(30).default("per kg"),
  category: z.string().trim().min(2, "Category is required").max(40),
  image: z.string().trim().max(500).nullable().optional(),
  stock: z.coerce.number().int().min(0).max(100000),
  featured: z.coerce.boolean().default(false),
  active: z.coerce.boolean().default(true),
});
export type ProductInput = z.infer<typeof productSchema>;

/** Maps the UI field names onto the original Item schema fields. */
export const toItemFields = (p: ProductInput) => ({
  itemCode: p.code, title: p.title, description: p.description, price: p.price, unit: p.unit,
  category: p.category, image: p.image || "", quantity: p.stock, featured: p.featured, active: p.active,
});

export async function listProducts(opts: { all?: boolean } = {}): Promise<Product[]> {
  await connect();
  const docs = await Item.find(opts.all ? {} : { active: { $ne: false } }).sort({ category: 1, title: 1 }).lean<ItemDoc[]>();
  return docs.map(toProduct);
}
export async function getProduct(id: string): Promise<Product | undefined> {
  if (!isValidObjectId(id)) return undefined;
  await connect();
  const d = await Item.findById(id).lean<ItemDoc>();
  return d ? toProduct(d) : undefined;
}
