import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Keeps the embedded database within the memory of an 8 GB laptop.
    execArgv: ["--liftoff-only"],
    fileParallelism: false,
  },
});
