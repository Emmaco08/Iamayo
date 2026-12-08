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
    sitemap: "https://iamayo.vercel.app/sitemap.xml",
    host: "https://iamayo.vercel.app",
  };
}
