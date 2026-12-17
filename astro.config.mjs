import { defineConfig } from "astro/config";
import { rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import { remarkReadingTime } from "./src/plugins/remark-reading-time.mjs";

// The design lab (/lab/) is for reviewing versions locally and is never published.
// `npm run build:lab` keeps it for the review server; a normal build drops it.
const keepLab = process.env.LAB === "1";
const dropLab = {
  name: "drop-lab",
  hooks: {
    "astro:build:done": async ({ dir, logger }) => {
      if (keepLab) return;
      await rm(fileURLToPath(new URL("lab/", dir)), { recursive: true, force: true });
      logger.info("Removed /lab/ from the build (set LAB=1 to keep it)");
    },
  },
};

const hidden = ["/lab/", "/thanks/", "/designs.json"];

export default defineConfig({
  output: "static",
  site: "https://dawoodkamar.com",
  trailingSlash: "ignore",
  integrations: [
    sitemap({ filter: (page) => !hidden.some((path) => new URL(page).pathname.startsWith(path)) }),
    dropLab,
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    remarkPlugins: [remarkReadingTime],
  },
});
