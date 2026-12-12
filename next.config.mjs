/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["mongoose"],
  poweredByHeader: false,
  images: {
    // lets the admin paste any https image link for a product
    remotePatterns: [{ protocol: "https", hostname: "**" }, { protocol: "http", hostname: "**" }],
  },
};
export default nextConfig;
