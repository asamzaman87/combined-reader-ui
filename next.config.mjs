import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack(config, { isServer }) {
    config.module.rules.push({
      test: /\.svg$/,
      use: [{ loader: "@svgr/webpack", options: { icon: true } }],
    });
    config.resolve.alias = {
      ...config.resolve.alias,
      "@/lib/i18n/translate$": path.join(root, isServer ? "src/lib/i18n/translate-server.ts" : "src/lib/i18n/translate-client.ts"),
      [path.join(root, "src/lib/i18n/translate")]: path.join(root, isServer ? "src/lib/i18n/translate-server.ts" : "src/lib/i18n/translate-client.ts"),
    };
    return config;
  },
};

export default nextConfig;
