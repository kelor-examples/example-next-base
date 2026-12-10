import type { NextConfig } from "next";
// kelor:imports
// kelor:imports:end

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// Functions that wrap the config, one entry each, such as `withNextIntl,` or
// `(config) => withSentryConfig(config, { silent: true }),`. The first entry
// wraps the config first.
const configWrappers: ((config: NextConfig) => NextConfig)[] = [
  // kelor:config-wrappers
  // kelor:config-wrappers:end
];

export default configWrappers.reduce(
  (config, wrap) => wrap(config),
  nextConfig,
);
