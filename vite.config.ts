import { defineConfig, type ViteDevServer, type PreviewServer } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";

async function practice(server: ViteDevServer | PreviewServer) {
  const api = await import(pathToFileURL(resolve("api/practice.mjs")).href);
  server.middlewares.use("/api/practice", api.default);
}
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss(), { name: "practice", configureServer: practice, configurePreviewServer: practice }],
  build: { copyPublicDir: !isSsrBuild },
}));
