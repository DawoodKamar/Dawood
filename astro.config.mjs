import { defineConfig } from "astro/config";
import { readdir, readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { readdirSync, readFileSync } from "node:fs";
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
      const out = fileURLToPath(dir);
      await rm(join(out, "lab"), { recursive: true, force: true });
      // Lab pages also left bundles in /_astro/. Keep only what the published pages load.
      const files = await readdir(out, { recursive: true });
      const used = new Set();
      const queue = files.filter((f) => /\.(html|xml|json|txt)$/.test(f) && !f.startsWith("_astro"));
      for (let i = 0; i < queue.length; i++) {
        const text = await readFile(join(out, queue[i]), "utf8");
        for (const [, name] of text.matchAll(/(?:\/_astro\/|\.\/)([\w.@-]+\.(?:js|css|woff2?|webp|png|jpe?g|svg|avif|gif|json|wasm|mp4))/g)) {
          const file = join("_astro", name);
          if (!used.has(file) && files.includes(file)) { used.add(file); if (/\.(js|css)$/.test(name)) queue.push(file); }
        }
      }
      const unused = files.filter((f) => f.startsWith("_astro/") && /\.\w+$/.test(f) && !used.has(f));
      await Promise.all(unused.map((f) => rm(join(out, f), { force: true })));
      logger.info(`Removed /lab/ and ${unused.length} lab-only bundles (set LAB=1 to keep them)`);
    },
  },
};

// /thoughts/ joins the sitemap once a post is published; until then the page is noindex.
const blog = new URL("./src/content/blog/", import.meta.url);
const published = readdirSync(blog).some((file) =>
  /\.mdx?$/.test(file) && !/^draft:\s*true\s*$/m.test(readFileSync(new URL(file, blog), "utf8")));
const hidden = ["/lab/", "/thanks/", "/designs.json", ...(published ? [] : ["/thoughts/"])];

export default defineConfig({
  output: "static",
  // OUT_DIR lets a production check build beside the review server's dist/.
  outDir: process.env.OUT_DIR || "./dist",
  site: "https://dawoodkamar.com",
  trailingSlash: "ignore",
  // Put each page's CSS inside its HTML. On a phone connection the separate stylesheet had to share
  // the line with the font, lake and portrait downloads, and first paint waited for it.
  build: { inlineStylesheets: "always" },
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
