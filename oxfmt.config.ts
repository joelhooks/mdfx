import ultracite from "ultracite/oxfmt";

export default {
  ...ultracite,
  ignorePatterns: [
    ...(ultracite.ignorePatterns ?? []),
    "node_modules/**",
    "pnpm-lock.yaml",
    ".agent_sources/**",
    ".brain/**",
    ".pi/**",
    "dist/**",
  ],
};
