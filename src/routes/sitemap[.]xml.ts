import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { branches } from "@/data/branches";

const BASE_URL = "https://studyluna-ai.lovable.app";

interface SitemapEntry {
  path: string;
  changefreq?: "daily" | "weekly" | "monthly" | "yearly";
  priority?: string;
}

const entries: SitemapEntry[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/platform", changefreq: "monthly", priority: "0.9" },
  { path: "/hub", changefreq: "weekly", priority: "0.9" },
  { path: "/roadmaps", changefreq: "monthly", priority: "0.8" },
  ...branches.map(({ slug }) => ({
    path: `/roadmaps/${slug}`,
    changefreq: "monthly" as const,
    priority: "0.8",
  })),
  { path: "/projects", changefreq: "weekly", priority: "0.8" },
  { path: "/luna-ai", changefreq: "monthly", priority: "0.8" },
  { path: "/industry-news", changefreq: "weekly", priority: "0.7" },
  { path: "/community", changefreq: "monthly", priority: "0.5" },
  { path: "/about", changefreq: "monthly", priority: "0.6" },
  { path: "/contact", changefreq: "monthly", priority: "0.5" },
  { path: "/privacy-policy", changefreq: "yearly", priority: "0.3" },
  { path: "/terms-of-service", changefreq: "yearly", priority: "0.3" },
];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const urls = entries.map((entry) =>
          [
            `  <url>`,
            `    <loc>${BASE_URL}${entry.path}</loc>`,
            entry.changefreq ? `    <changefreq>${entry.changefreq}</changefreq>` : null,
            entry.priority ? `    <priority>${entry.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
