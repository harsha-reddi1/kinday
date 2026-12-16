import type { NextConfig } from "next";

const isGhPages =
  process.env.DEPLOY_TARGET === "gh-pages" ||
  (process.env.GITHUB_ACTIONS === "true" && !process.env.VERCEL);
const isVercel = process.env.VERCEL === "1" || process.env.DEPLOY_TARGET === "vercel";
const isStaticExport = isGhPages || isVercel;

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: isStaticExport ? "export" : undefined,
  basePath: isGhPages ? "/kinday" : "",
  trailingSlash: isStaticExport,
  images: {
    unoptimized: true,
  },
  ...(isStaticExport
    ? {}
    : {
        async rewrites() {
          return [
            {
              source: "/api/v1/:path*",
              destination: "http://127.0.0.1:8000/api/v1/:path*",
            },
          ];
        },
      }),
};

export default nextConfig;
