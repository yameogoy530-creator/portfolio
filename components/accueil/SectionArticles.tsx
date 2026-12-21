import { Suspense } from "react";
import Link from "next/link";
import Conteneur from "@/components/Conteneur";
import CarteArticle from "@/components/CarteArticle";
import { prisma } from "@/lib/prisma";
import Apparition from "@/components/animations/Apparition";
import { lectureSecurisee } from "@/lib/securise";

export default function SectionArticles() {
  return (
    <Suspense fallback={null}>
      <ArticlesRecents />
    </Suspense>
  );
}

async function ArticlesRecents() {
  const articles = await lectureSecurisee(
    () =>
      prisma.article.findMany({
        where: { statut: "PUBLISHED" },
        orderBy: [
          { datePublication: { sort: "desc", nulls: "last" } },
          { createdAt: "desc" },
        ],
        take: 3,
        select: {
          slug: true,
          titre: true,
          extrait: true,
          categorie: true,
          datePublication: true,
          imageCouverture: true,
          texteAltImage: true,
        },
      }),
    [],
  );

  if (articles.length === 0) return null;

  return (
    <Apparition>
      <section
        aria-labelledby="articles-accueil-titre"
        className="py-20 sm:py-28 lg:py-32"
      >
        <Conteneur>
          <p className="mb-6 font-mono text-xs uppercase tracking-[0.18em] text-aubergine sm:text-sm">
            05 / NOTES &amp; DÉCOUVERTES
          </p>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
            <h2
              className="font-serif text-4xl leading-tight tracking-[-0.03em] text-encre sm:text-5xl lg:text-6xl"
              id="articles-accueil-titre"
            >
              J&apos;apprends, je partage<span className="text-violet">.</span>
            </h2>
            <Link
              className="inline-flex min-h-11 items-center rounded-sm font-medium text-aubergine underline decoration-aubergine/30 underline-offset-4 hover:text-violet hover:decoration-violet focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet"
              href="/articles"
            >
              Tous les articles
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article, index) => (
              <Apparition decalage={index * 0.08} key={article.slug}>
                <CarteArticle article={article} />
              </Apparition>
            ))}
          </div>
        </Conteneur>
      </section>
    </Apparition>
  );
}
