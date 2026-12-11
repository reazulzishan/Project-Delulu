import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://nothighor.bd";
  const paths = [
    "/",
    "/en",
    "/bn",
    "/product",
    "/ai-document-intelligence",
    "/for-muhuris",
    "/for-lawyers",
    "/for-chambers",
    "/pricing",
    "/security",
    "/about",
    "/contact",
    "/login",
  ];
  return paths.map((p, idx) => ({
    url: `${base}${p}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: idx < 3 ? 1.0 : 0.8,
  }));
}
