import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores(["src/payload-types.ts", "src/app/(payload)/admin/importMap.js"]),
  {
    files: ["src/migrations/*.ts"],
    rules: {
      // Payload always generates these arguments, even for SQL-only migrations.
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^(payload|req)$" }],
    },
  },
]);
