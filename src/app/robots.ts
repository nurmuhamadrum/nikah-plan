import type { MetadataRoute } from "next";
import { getAppUrl } from "@/lib/utils";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getAppUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/demo",
          "/demo/undangan",
          "/kalkulator-nikah",
          "/blog",
          "/blog/",
          "/user-guide",
          "/u/",
        ],
        disallow: [
          "/admin",
          "/admin/login",
          "/api/",
          "/dashboard",
          "/vendors",
          "/undangan",
          "/angpao",
          "/panduan",
          "/settings",
          "/checkout",
          "/claim-account",
          "/onboarding",
          "/join/",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
