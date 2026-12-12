import "server-only";
import mongoose, { Schema, type InferSchemaType } from "mongoose";
import bcrypt from "bcryptjs";

/* ------------------------------------------------------------------ *
 * Collections follow the original MERN project (same model names, so
 * MongoDB uses the same collections: users, items, orders, contacts).
 * New fields are optional/defaulted, so existing documents still work.
 * ------------------------------------------------------------------ */

const userSchema = new Schema({
  fullname: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["user", "admin"], default: "user" },
});

const itemSchema = new Schema({
  itemCode: { type: String, unique: true },
  title: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, required: true },
  image: { type: String },
  quantity: { type: Number, required: true }, // stock on hand
  // added for the new storefront (all optional)
  description: { type: String, default: "" },
  unit: { type: String, default: "per kg" },
  featured: { type: Boolean, default: false },
  active: { type: Boolean, default: true },
});

export const ORDER_STATUSES = ["pending", "confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

const orderSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User" }, // optional: guests can order
    name: { type: String, required: true },
    email: { type: String },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    orderItems: [
      {
        itemCode: { type: String, required: true },
        title: { type: String, required: true },
        quantity: { type: Number, required: true },
        price: { type: Number, required: true },
        unit: { type: String, default: "" },
      },
    ],
    // added
    orderNo: { type: Number, index: true },
    city: String,
    note: String,
    payment: { type: String, default: "cod" },
    status: { type: String, enum: ORDER_STATUSES, default: "pending" },
    subtotal: Number,
    deliveryFee: { type: Number, default: 0 },
    total: Number,
  },
  { timestamps: true },
);

const contactSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const counterSchema = new Schema({ _id: String, seq: { type: Number, default: 0 } });
// Uploaded product photos live in MongoDB too, so uploads work on serverless hosts (Vercel).
const imageSchema = new Schema({ data: { type: Buffer, required: true }, contentType: { type: String, required: true } }, { timestamps: true });

const m = mongoose.models;
export const User = m.User || mongoose.model("User", userSchema);
export const Item = m.Item || mongoose.model("Item", itemSchema);
export const Order = m.Order || mongoose.model("Order", orderSchema);
export const Contact = m.Contact || mongoose.model("Contact", contactSchema);
export const Counter = m.Counter || mongoose.model("Counter", counterSchema);
export const ImageDoc = m.ImageDoc || mongoose.model("ImageDoc", imageSchema);

export type ItemDoc = InferSchemaType<typeof itemSchema> & { _id: mongoose.Types.ObjectId };
export type OrderDoc = InferSchemaType<typeof orderSchema> & { _id: mongoose.Types.ObjectId; createdAt?: Date; updatedAt?: Date };
export type ContactDoc = InferSchemaType<typeof contactSchema> & { _id: mongoose.Types.ObjectId; createdAt?: Date };

/* ------------------------------ connection ------------------------------ */

const g = globalThis as unknown as { __mongo?: { p?: Promise<typeof mongoose> } };

export async function connect() {
  const uri = process.env.MONGOURI;
  if (!uri) throw new Error("MONGOURI is not set. Add it to .env.local (see .env.example).");
  g.__mongo ??= {};
  if (!g.__mongo.p) {
    g.__mongo.p = mongoose
      .connect(uri, { serverSelectionTimeoutMS: 10_000 })
      .then(async (mg) => { await setup(); return mg; })
      .catch((e) => { g.__mongo!.p = undefined; throw e; });
  }
  return g.__mongo.p;
}

export async function nextOrderNo(): Promise<number> {
  const c = await Counter.findOneAndUpdate({ _id: "order" }, { $inc: { seq: 1 } }, { upsert: true, returnDocument: "after" });
  return c!.seq;
}

/** One-time, idempotent: first admin, starter products, and numbering for pre-existing orders. */
async function setup() {
  const adminEmail = (process.env.ADMIN_EMAIL || "").toLowerCase();
  const adminPass = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPass && !(await User.exists({ role: "admin" }))) {
    await User.updateOne(
      { email: adminEmail },
      { $setOnInsert: { fullname: "Shop Admin", email: adminEmail, password: bcrypt.hashSync(adminPass, 10) }, $set: { role: "admin" } },
      { upsert: true },
    );
  }

  if ((await Item.estimatedDocumentCount()) === 0) {
    await Item.insertMany([
      { itemCode: "GJ-001", title: "Gulab Jamun", description: "Soft khoya dumplings soaked in cardamom-scented sugar syrup, served warm.", price: 1400, unit: "per kg", category: "Mithai", image: "/images/gulab-jamun.webp", quantity: 40, featured: true },
      { itemCode: "RG-001", title: "Rasgulla", description: "Spongy cottage-cheese balls in light, chilled syrup. A Bengali classic.", price: 1300, unit: "per kg", category: "Mithai", image: "/images/rasgulla.webp", quantity: 35, featured: true },
      { itemCode: "BF-001", title: "Kaju Barfi", description: "Rich milk fudge topped with pistachio, almond slivers and silver leaf.", price: 2400, unit: "per kg", category: "Mithai", image: "/images/barfi.webp", quantity: 25, featured: true },
      { itemCode: "CK-001", title: "Chocolate Cake", description: "Moist triple-layer chocolate cake with glossy ganache. Order a day ahead for custom sizes.", price: 2200, unit: "per 2 lb", category: "Cakes & Bakery", image: "/images/chocolate-cake.webp", quantity: 12, featured: true },
      { itemCode: "CK-002", title: "Pink Velvet Cake", description: "Soft strawberry sponge with whipped cream frosting — made for birthdays.", price: 2400, unit: "per 2 lb", category: "Cakes & Bakery", image: "/images/pink-cake.webp", quantity: 10 },
    ]);
  }

  // Orders placed by the old app have no order number / totals / status. Backfill once, oldest first.
  const legacy = await Order.find({ orderNo: { $exists: false } }).sort({ _id: 1 });
  for (const o of legacy) {
    const subtotal = o.orderItems.reduce((n: number, i: { price: number; quantity: number }) => n + i.price * i.quantity, 0);
    o.orderNo = await nextOrderNo();
    o.subtotal = subtotal;
    o.total = subtotal;
    o.deliveryFee = 0;
    o.status = "delivered"; // old orders predate status tracking; treat as already handled
    await o.save({ timestamps: false });
  }
}
