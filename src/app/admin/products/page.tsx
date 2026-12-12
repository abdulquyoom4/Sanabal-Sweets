import type { Metadata } from "next";
import ProductsClient from "./ProductsClient";
export const metadata: Metadata = { title: "Products" };
export default function Page() { return <ProductsClient />; }
