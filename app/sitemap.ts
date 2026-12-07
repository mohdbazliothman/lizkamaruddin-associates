import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  // Only canonical indexable content pages; no fabricated modification dates.
  return ["/", "/team", "/comms-academy", "/courses"].map(path => ({ url: `${SITE_URL}${path}` }));
}
