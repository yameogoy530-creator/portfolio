import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { io } from "next/cache";
import Conteneur from "@/components/Conteneur";
import ContenuArticle, { calculerTempsLecture } from "@/components/ContenuArticle";
import { prisma } from "@/lib/prisma";
import { absoluteUrl } from "@/lib/seo";

export const instant = false;

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [article, parametres] = await Promise.all([
    prisma.article.findFirst({
      where: { slug, statut: "PUBLISHED" },
      select: {
        titre: true,
        extrait: true,
        imageCouverture: true,
        texteAltImage: true,
      },
    }),
    prisma.settings.findUnique({
      where: { id: "principal" },
      select: { titreSite: true },
    }),
  ]);
  if (!article) return { title: "Article introuvable" };

  const url = absoluteUrl(`/articles/${encodeURIComponent(slug)}`);
  const titreSite = parametres?.titreSite?.trim() || "Yannick | Portfolio";
  const image = article.imageCouverture?.trim();
  return {
    title: article.titre,
    description: article.extrait,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "fr_FR",
      siteName: titreSite,
      title: article.titre,
      description: article.extrait,
      url,
      images: [
        {
          url: image || absoluteUrl("/opengraph-image"),
          alt: article.texteAltImage?.trim() || article.titre,
        },
      ],
    },
  };
}

function dateFrancaise(date: Date): string {
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function estImageBlob(url: string | null): url is string {
  if (!url) return false;
  try {
    const adresse = new URL(url);
    return (
      adresse.protocol === "https:" &&
      adresse.hostname.endsWith(".public.blob.vercel-storage.com")
    );
  } catch {
    return false;
  }
}

export default function ArticleDetailPage({ params }: Props) {
  return (
    <Suspense fallback={<ChargementArticle />}>
      <ContenuDetailArticle params={params} />
    </Suspense>
  );
}

function ChargementArticle() {
  return (
    <Conteneur>
      <p className="py-16 text-aubergine">Chargement de l&apos;article…</p>
    </Conteneur>
  );
}

async function ContenuDetailArticle({ params }: Props) {
  await io();
  const { slug } = await params;
  const article = await prisma.article.findFirst({
    where: { slug, statut: "PUBLISHED" },
    select: {
      titre: true,
      extrait: true,
      contenu: true,
      categorie: true,
      datePublication: true,
      imageCouverture: true,
      texteAltImage: true,
    },
  });
  if (!article) notFound();

  const minutes = calculerTempsLecture(article.contenu);
  return (
    <article>
      <Conteneur className="py-12 sm:py-16">
        <Link
          className="inline-flex min-h-11 items-center rounded-sm font-medium text-aubergine underline underline-offset-4 hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet"
          href="/articles"
        >
          Tous les articles
        </Link>
        <header className="mx-auto mt-10 max-w-3xl">
          {article.categorie ? (
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-aubergine/70">
              {article.categorie}
            </p>
          ) : null}
          <h1 className="mt-4 font-serif text-4xl leading-tight tracking-[-0.03em] text-encre sm:text-6xl">
            {article.titre}
            <span className="text-violet">.</span>
          </h1>
          <p className="mt-5 text-lg leading-8 text-aubergine/85">
            {article.extrait}
          </p>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-aubergine/70">
            {article.datePublication ? (
              <time dateTime={article.datePublication.toISOString()}>
                {dateFrancaise(article.datePublication)}
              </time>
            ) : null}
            <span>{minutes} min de lecture</span>
          </div>
        </header>

        {estImageBlob(article.imageCouverture) ? (
          <figure className="relative mx-auto mt-10 aspect-[16/9] max-w-5xl overflow-hidden rounded-3xl bg-lilas/40">
            <Image
              alt={article.texteAltImage?.trim() || article.titre}
              className="object-cover"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 960px"
              src={article.imageCouverture}
            />
          </figure>
        ) : null}

        <div className="mx-auto mt-12 max-w-3xl pb-12 sm:mt-16 sm:pb-16">
          <ContenuArticle texte={article.contenu} />
        </div>
      </Conteneur>
    </article>
  );
}
