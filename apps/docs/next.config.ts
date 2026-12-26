import type { NextConfig } from "next";

/**
 * The docs site is fully static (no API routes, middleware, ISR or
 * server image optimization), so production hosting is a static export
 * on Cloudflare Pages. The export is opt-in via NEXT_OUTPUT_EXPORT=1
 * (see the root `deploy:build` script) so local `next start` and the
 * Playwright webServer keep working unchanged.
 */
const isStaticExport = process.env.NEXT_OUTPUT_EXPORT === "1";

const nextConfig: NextConfig = {
  transpilePackages: ["@pixoui/ui", "@pixoui/icons"],
  ...(isStaticExport
    ? {
        output: "export" as const,
        trailingSlash: true,
        images: { unoptimized: true },
      }
    : {}),
};

export default nextConfig;
