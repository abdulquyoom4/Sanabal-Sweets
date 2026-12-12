import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getUser } from "@/lib/auth";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const u = await getUser();
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[200] focus:rounded-lg focus:bg-gold focus:px-3 focus:py-2">Skip to content</a>
      <Navbar user={u ? { fullname: u.fullname, role: u.role } : null} />
      <main id="main" className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
