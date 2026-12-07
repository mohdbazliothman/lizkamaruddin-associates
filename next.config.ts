import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  async headers() {
    return [
      { source: "/fonts/poppins/:file", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/rsvp/calendar", headers: [{ key: "X-Robots-Tag", value: "noindex" }] }
    ];
  },
  async redirects() {
    return [
      { source: "/academylaunch", destination: "/rsvp", permanent: true },
      { source: "/academylaunch/calendar", destination: "/rsvp/calendar", permanent: true }
    ];
  }
};

export default nextConfig;
