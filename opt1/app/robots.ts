import type { MetadataRoute } from "next";

const BASE_URL = "https://artfulijewelry.id";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Keep account/admin, auth API, and the inquiry workspace out of the index.
      disallow: [
        "/admin",
        "/account",
        "/login",
        "/signup",
        "/inquiry",
        "/forgot-password",
        "/reset-password",
        "/api/auth",
        "/api/cart",
        "/api/checkout",
        "/api/orders",
        "/api/webhooks",
      ],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
