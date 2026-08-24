import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // tesseract.js spawns a Node worker via a relative script path that
  // Turbopack/webpack bundling breaks (MODULE_NOT_FOUND). pdf-parse (v1)
  // has a `!module.parent` debug-mode check that misfires under bundling
  // (module.parent is always undefined in a bundled module graph), making
  // it try to read a nonexistent test fixture on every import. Both are
  // opted out of bundling so they load with native `require` instead,
  // which preserves real CommonJS module semantics.
  serverExternalPackages: ["tesseract.js", "pdf-parse"],
};

export default nextConfig;
