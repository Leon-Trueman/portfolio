/** @type {import('next').NextConfig} */
const nextConfig = {
  // Legacy routes from v1 → chapters on the single page.
  // Temporary (307) until Phase 9, then switch `permanent: true`.
  async redirects() {
    return [
      { source: "/about", destination: "/#stack", permanent: false },
      { source: "/contact", destination: "/#contact", permanent: false },
      { source: "/projects", destination: "/#work", permanent: false },
      { source: "/projects/neverbux", destination: "/#case-neverbux", permanent: false },
      { source: "/projects/planet-cellular", destination: "/#work", permanent: false },
    ];
  },
};

export default nextConfig;
