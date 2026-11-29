import { defineConfig } from "oxlint";
import core from "ultracite/oxlint/core";

export default defineConfig({
  extends: [core],
  ignorePatterns: [
    ...(core.ignorePatterns ?? []),
    ".agent_sources/**",
    ".agent-sources/**",
    "node_modules/**",
    ".brain/**",
    ".pi/**",
    "**/dist/**",
    "scripts/**",
  ],
  options: { typeAware: true },
  overrides: [
    {
      files: [
        "src/**/*.ts",
        "test/{anchors,mdfx,properties,rat-stack}.test.ts",
      ],
      rules: { "sort-keys": "off" },
    },
    {
      files: ["src/tags.ts"],
      rules: { "no-use-before-define": "off" },
    },
  ],
  rules: {
    "typescript/promise-function-async": "off",
    "unicorn/throw-new-error": "off",
  },
});
