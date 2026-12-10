import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/", "/hero-lab"],
      },
    ],
    sitemap: "https://ayoonchain.vercel.app/sitemap.xml",
    host: "https://ayoonchain.vercel.app",
  };
}
