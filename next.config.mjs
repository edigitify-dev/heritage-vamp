/** @type {import('next').NextConfig} */
const nextConfig = {
  // Old URLs keep working and land on the new shop pages.
  async redirects() {
    return [
      { source: "/shop", destination: "/collections", permanent: true },
      { source: "/shop/:slug", destination: "/products/:slug", permanent: true },
    ];
  },
};
export default nextConfig;
