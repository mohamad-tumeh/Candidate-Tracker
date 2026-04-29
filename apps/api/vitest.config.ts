import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    setupFiles: ["./src/test/setup.ts"],
    globals: true,
    fileParallelism: false,
    maxWorkers: 1,
    minWorkers: 1
  }
});
