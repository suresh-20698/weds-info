import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite";
import { weddings } from "./src/data/weddings.ts";

function escapeHtmlAttr(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function weddingMetaPagesPlugin(): Plugin {
  return {
    name: "wedding-meta-pages",
    apply: "build",
    closeBundle() {
      const distDir = resolve(import.meta.dirname, "dist");
      const baseHtml = readFileSync(resolve(distDir, "index.html"), "utf8");

      for (const wedding of weddings) {
        const ceremonySchedule = wedding.events
          .map((event) => `${event.label}: ${event.dateLabel} · ${event.timeLabel}`)
          .join(" | ");
        const description = `${wedding.occasion} (${wedding.dateSummary}) at ${wedding.venue.name}. ${ceremonySchedule}`;
        const safeTitle = escapeHtmlAttr(wedding.title);
        const safeDescription = escapeHtmlAttr(description);

        const html = baseHtml
          .replace(/<title>[^<]*<\/title>/, `<title>${safeTitle}</title>`)
          .replace(
            /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
            `<meta name="description" content="${safeDescription}" />`,
          )
          .replace(
            /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
            `<meta property="og:title" content="${safeTitle}" />`,
          )
          .replace(
            /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
            `<meta property="og:description" content="${safeDescription}" />`,
          )
          .replace(
            /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
            `<meta name="twitter:title" content="${safeTitle}" />`,
          )
          .replace(
            /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
            `<meta name="twitter:description" content="${safeDescription}" />`,
          );

        const routeDir = resolve(distDir, wedding.slug);
        mkdirSync(routeDir, { recursive: true });
        writeFileSync(resolve(routeDir, "index.html"), html, "utf8");
      }
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), weddingMetaPagesPlugin()],
  server: {
    port: 3000,
  },
});
