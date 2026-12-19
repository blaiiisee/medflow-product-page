import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        home: "index.html",
        demonstration: "demonstration/index.html",
        architecture: "architecture/index.html",
      },
    },
  },
});
