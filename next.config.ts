import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Het PDF-bestand in /private wordt meegenomen in de serverbundel voor de download-route.
  outputFileTracingIncludes: {
    "/api/download": ["./private/**/*"],
  },
};

export default nextConfig;
