import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import Conteneur from "@/components/Conteneur";
import EnTetePage from "@/components/EnTetePage";
import CarteArticle from "@/components/CarteArticle";
import { io } from "next/cache";
import { prisma } from "@/lib/prisma";
import { absoluteUrl } from "@/lib/seo";
import Apparition from "@/components/animations/Apparition";

export const metadata: Metadata = {
  title: "Articles",
  alternates: { canonical: absoluteUrl("/articles") },
};

export const instant = false;

const articlesParPage = 9;

function urlPage(numero: number): string {
  return numero > 1 ? `/articles?page=${numero}` : "/articles";
}

export default function ArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  return (
    <>
      <EnTetePage
        label="05 / NOTES & DÉCOUVERTES"
        titre="Articles"
        intro="Des notes et découvertes partagées au fil de mon apprentissage."
      />
      <Suspense fallback={<ChargementArticles />}>
        <ListeArticles searchParams={searchParams} />
      </Suspense>
    </>
  );
}

function ChargementArticles() {
  return (
    <Conteneur>
      <p className="mb-20 rounded-3xl border border-aubergine/10 bg-white/50 p-8 text-aubergine sm:mb-28">
        Chargement des articles…
      </p>
    </Conteneur>
  );
}

async function ListeArticles({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  await io();
  const { page: pageBrute } = await searchParams;
  const valeurPage = Array.isArray(pageBrute) ? pageBrute[0] : pageBrute;
  const nombrePageDemande = Number(valeurPage);
  const pageDemande =
    Number.isSafeInteger(nombrePageDemande) && nombrePageDemande > 0
      ? nombrePageDemande
      : 1;
  const nombreArticles = await prisma.article.count({
    where: { statut: "PUBLISHED" },
  });

  if (nombreArticles === 0) {
    return (
      <Conteneur>
        <p className="mb-20 rounded-3xl border border-aubergine/10 bg-white/50 p-8 text-aubergine sm:mb-28">
          Aucun article pour l&apos;instant.
        </p>
      </Conteneur>
    );
  }

  const nombrePages = Math.ceil(nombreArticles / articlesParPage);
  const page = Math.min(pageDemande, nombrePages);
  const articles = await prisma.article.findMany({
    where: { statut: "PUBLISHED" },
    orderBy: [
      { datePublication: { sort: "desc", nulls: "last" } },
      { createdAt: "desc" },
    ],
    skip: (page - 1) * articlesParPage,
    take: articlesParPage,
    select: {
      slug: true,
      titre: true,
      extrait: true,
      categorie: true,
      datePublication: true,
      imageCouverture: true,
      texteAltImage: true,
    },
  });

  return (
    <Conteneur>
      <div className="mb-20 grid gap-6 sm:grid-cols-2 lg:mb-28 lg:grid-cols-3">
        {articles.map((article, index) => (
          <Apparition decalage={index * 0.08} key={article.slug}>
            <CarteArticle article={article} />
          </Apparition>
        ))}
      </div>
      {nombrePages > 1 ? (
        <nav
          aria-label="Pagination des articles"
          className="mb-20 flex flex-wrap items-center justify-center gap-3"
        >
          {page > 1 ? (
            <Link
              className="inline-flex min-h-11 items-center rounded-full border border-aubergine/20 px-4 text-sm font-medium text-aubergine hover:border-violet hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
              href={urlPage(page - 1)}
            >
              Articles précédents
            </Link>
          ) : null}
          <p aria-live="polite" className="px-2 text-sm text-aubergine">
            Page {page} sur {nombrePages}
          </p>
          {page < nombrePages ? (
            <Link
              className="inline-flex min-h-11 items-center rounded-full border border-aubergine/20 px-4 text-sm font-medium text-aubergine hover:border-violet hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
              href={urlPage(page + 1)}
            >
              Articles suivants
            </Link>
          ) : null}
        </nav>
      ) : null}
    </Conteneur>
  );
}
