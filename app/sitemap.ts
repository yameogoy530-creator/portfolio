import type { MetadataRoute } from "next";
import { io } from "next/cache";
import { prisma } from "@/lib/prisma";
import { absoluteUrl } from "@/lib/seo";
import { filtreProjetPublie } from "@/lib/projets-publics";

const pagesPubliques = [
  "/",
  "/projets",
  "/articles",
  "/a-propos",
  "/parcours",
  "/competences",
  "/contact",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await io();
  const [projets, articles] = await Promise.all([
    prisma.project.findMany({
      where: filtreProjetPublie(),
      select: { slug: true, updatedAt: true },
    }),
    prisma.article.findMany({
      where: { statut: "PUBLISHED" },
      select: { slug: true, updatedAt: true },
    }),
  ]);

  return [
    ...pagesPubliques.map((path) => ({ url: absoluteUrl(path) })),
    ...projets.map((projet) => ({
      url: absoluteUrl(`/projets/${encodeURIComponent(projet.slug)}`),
      lastModified: projet.updatedAt,
    })),
    ...articles.map((article) => ({
      url: absoluteUrl(`/articles/${encodeURIComponent(article.slug)}`),
      lastModified: article.updatedAt,
    })),
  ];
}
