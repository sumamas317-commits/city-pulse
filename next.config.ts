import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
  // Browsers listen to Firestore only when the server also saves there. Only "yes" or "" reaches them, never the key.
  env: { FIRESTORE_LIVE: process.env.FIREBASE_SERVICE_ACCOUNT ? "yes" : "" },
  // Hostinger's build server blocks the local connections that Tailwind's loader uses in child processes, so
  // it runs in worker threads there. "force" because Next.js turns them off on Node 24 (nodejs/node#65100).
  experimental: process.platform === "linux" ? { turbopackPluginRuntimeStrategy: "forceWorkerThreads" } : {},
  // Phones install the file only when it arrives as an Android package.
  headers: async () => [{ source: "/city-pulse.apk", headers: [
    { key: "Content-Type", value: "application/vnd.android.package-archive" },
    { key: "Content-Disposition", value: 'attachment; filename="city-pulse.apk"' },
    { key: "Cache-Control", value: "no-cache" },
  ] }],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
