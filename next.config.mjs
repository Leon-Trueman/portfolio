/** @type {import('next').NextConfig} */
const nextConfig = {
  // Legacy routes from v1 → chapters on the single page.
  // Permanent (308) since the v3 release. The browser keeps the #hash of the destination.
  async redirects() {
    return [
      { source: "/about", destination: "/#stack", permanent: true },
      { source: "/contact", destination: "/#contact", permanent: true },
      { source: "/projects", destination: "/#work", permanent: true },
      { source: "/projects/neverbux", destination: "/#case-neverbux", permanent: true },
      { source: "/projects/planet-cellular", destination: "/#work", permanent: true },
    ];
  },
};

export default nextConfig;
