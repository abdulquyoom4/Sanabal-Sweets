import type { Metadata, Viewport } from "next";
import "./globals.css";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
  title: { default: "Sanabal Sweets — Fresh mithai, cakes & bakery", template: "%s · Sanabal Sweets" },
  description: "Order fresh mithai, cakes and bakery treats from Sanabal Sweets with home delivery.",
  icons: { icon: "/images/logo.webp" },
};
export const viewport: Viewport = { themeColor: "#0b2b17" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
