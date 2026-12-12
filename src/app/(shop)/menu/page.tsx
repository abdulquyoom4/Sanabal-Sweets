import type { Metadata } from "next";
import { Suspense } from "react";
import { listProducts } from "@/lib/products";
import MenuClient from "./MenuClient";

export const metadata: Metadata = { title: "Menu", description: "Browse our full range of mithai, cakes and bakery items." };
export const dynamic = "force-dynamic";

export default async function MenuPage() {
  const products = await listProducts();
  return (
    <>
      <section className="relative overflow-hidden bg-mint pb-14 pt-16 text-center">
        <div className="sprinkles absolute inset-0" aria-hidden />
        <div className="container-x relative">
          <p className="font-display text-lg italic text-green">Baked fresh, every single morning</p>
          <h1 className="mt-1 text-4xl font-bold text-forest sm:text-6xl">Our Bakery Menu</h1>
          <p className="mx-auto mt-3 max-w-xl text-muted">Cakes, mithai and treats made with butter, milk and love. Add your favourites to the cart and we&apos;ll bring them to your door.</p>
        </div>
        <div className="scallop-top absolute inset-x-0 bottom-0" style={{ ["--scallop" as string]: "#fffaf0" }} aria-hidden />
      </section>
      <Suspense><MenuClient products={products} /></Suspense>
    </>
  );
}
