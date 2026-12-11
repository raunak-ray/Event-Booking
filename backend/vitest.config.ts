import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "node",
    env: {
      NODE_ENV: "testing",
      BASE_URL: "http://localhost:5000",
    },
    setupFiles: ["./tests/setup.ts"],
    fileParallelism: false,
  },
});
