import type { NextConfig } from "next";

// GitHub Pages serves this repository under /CourtpathDocs.
const basePath = "/CourtpathDocs";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
