import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

/** Only production is indexable. Staging and previews are blocked (PROJECT_BRIEF §16). */
export default function robots(): MetadataRoute.Robots {
  if (process.env.APP_ENV !== "production") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/*/account", "/*/admin", "/*/book/"] },
    sitemap: new URL("/sitemap.xml", siteConfig.url).toString(),
  };
}
