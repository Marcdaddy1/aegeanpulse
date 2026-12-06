import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Short address said out loud at the end of Change Studio Shorts (links in
  // Shorts aren't clickable, so viewers type it). Temporary until the page is final.
  async redirects() {
    return [{ source: "/reveals", destination: "/property-reveals", permanent: false }];
  },
};

export default nextConfig;
