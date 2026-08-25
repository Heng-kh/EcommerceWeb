import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      usePolling: true,
    },
    fs: {
      // Brackets in parent folder names (e.g. [~OTHER~]) break Vite's default path checks.
      allow: [rootDir, path.resolve(rootDir, "..")],
      strict: false,
    },
  },
});
