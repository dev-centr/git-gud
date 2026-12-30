import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import solidPlugin from "@solidjs/vite-plugin";
import { defineConfig } from "vite";

export default defineConfig({
  base: "/",
  plugins: [tailwindcss(), solidPlugin()],
  resolve: {
    alias: {
      "~": resolve(import.meta.dirname, "src"),
    },
  },
  optimizeDeps: {
    exclude: ["@hci-nerdz/cult-ui-solid"],
  },
  build: {
    target: "es2022",
    outDir: "dist",
  },
});
