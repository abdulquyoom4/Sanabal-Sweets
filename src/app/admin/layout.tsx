import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { requireAdmin, getUser } from "@/lib/auth";
import AdminNav from "./AdminNav";
import { connect, Contact, Order } from "@/lib/db";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  if (!admin) redirect((await getUser()) ? "/" : "/login?next=/admin");
  await connect();
  const [pending, unread] = await Promise.all([Order.countDocuments({ status: "pending" }), Contact.countDocuments({ isRead: { $ne: true } })]);
  return (
    <div className="min-h-screen bg-[#f6f1e3] lg:grid lg:grid-cols-[250px_1fr]">
      <AdminNav name={admin.fullname} pending={pending} unread={unread} />
      <div className="min-w-0 p-4 sm:p-8">{children}</div>
    </div>
  );
}
