import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Conteneur from "@/components/Conteneur";
import { prisma } from "@/lib/prisma";
import { absoluteUrl } from "@/lib/seo";
import { filtreProjetPublie } from "@/lib/projets-publics";

export const instant = false;

type ParametresProjet = {
  params: Promise<{ slug: string }>;
};

async function obtenirProjetPublie(slug: string) {
  return prisma.project.findFirst({
    where: filtreProjetPublie(slug),
    select: {
      titre: true,
      slug: true,
      descriptionCourte: true,
      descriptionDetaillee: true,
      imagePrincipale: true,
      dateRealisation: true,
      lienGithub: true,
      lienDemo: true,
      categorie: {
        select: { nom: true },
      },
      technologies: {
        select: {
          technologie: { select: { nom: true } },
        },
      },
      images: {
        orderBy: { ordre: "asc" },
        select: {
          url: true,
          texteAlt: true,
          ordre: true,
        },
      },
    },
  });
}

export async function generateMetadata({
  params,
}: ParametresProjet): Promise<Metadata> {
  const { slug } = await params;
  const [projet, parametres] = await Promise.all([
    obtenirProjetPublie(slug),
    prisma.settings.findUnique({
      where: { id: "principal" },
      select: { titreSite: true },
    }),
  ]);

  if (!projet) {
    return {
      title: "Projets",
      alternates: { canonical: absoluteUrl("/projets") },
    };
  }

  const url = absoluteUrl(`/projets/${encodeURIComponent(slug)}`);
  const titreSite = parametres?.titreSite?.trim() || "Yannick | Portfolio";
  return {
    title: projet.titre,
    description: projet.descriptionCourte,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "fr_FR",
      siteName: titreSite,
      title: projet.titre,
      description: projet.descriptionCourte,
      url,
      images: projet.imagePrincipale
        ? [{ url: projet.imagePrincipale, alt: projet.titre }]
        : [{ url: absoluteUrl("/opengraph-image"), alt: "Yannick" }],
    },
  };
}

export default async function DetailProjetPage({ params }: ParametresProjet) {
  const { slug } = await params;
  const projet = await obtenirProjetPublie(slug);

  if (!projet) {
    notFound();
  }

  return (
    <Conteneur className="py-12 sm:py-20">
      <article className="mx-auto max-w-4xl">
        <Link
          className="inline-flex min-h-11 items-center rounded-sm font-medium text-aubergine underline decoration-aubergine/35 underline-offset-4 hover:text-violet hover:decoration-violet focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet"
          href="/projets"
        >
          Tous les projets
        </Link>

        <header className="mt-12 border-b border-aubergine/15 pb-10 sm:mt-16 sm:pb-12">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-aubergine/75">
            {projet.categorie.nom}
          </p>
          <h1 className="mt-5 font-serif text-4xl leading-tight tracking-[-0.04em] text-encre sm:text-6xl">
            {projet.titre}
            <span className="text-violet">.</span>
          </h1>
          <p className="mt-6 text-sm text-aubergine/75">
            Réalisé le{" "}
            <time dateTime={projet.dateRealisation.toISOString()}>
              {projet.dateRealisation.toLocaleDateString("fr-FR", {
                day: "numeric",
                month: "long",
                year: "numeric",
                timeZone: "UTC",
              })}
            </time>
          </p>
        </header>

        {projet.imagePrincipale ? (
          <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-3xl bg-lilas/50 sm:mt-10">
            <Image
              alt={
                projet.images.find(
                  (image) => image.url === projet.imagePrincipale,
                )?.texteAlt?.trim() || projet.titre
              }
              className="object-cover"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 896px"
              src={projet.imagePrincipale}
            />
          </div>
        ) : null}

        <div className="py-10 sm:py-12">
          <h2 className="font-serif text-2xl text-aubergine">
            À propos du projet
          </h2>
          <p className="mt-5 whitespace-pre-line text-base leading-8 text-aubergine/90 sm:text-lg">
            {projet.descriptionDetaillee}
          </p>
        </div>

        {projet.technologies.length > 0 ? (
          <section
            aria-labelledby="technologies-titre"
            className="border-t border-aubergine/15 py-8"
          >
            <h2
              className="font-mono text-xs uppercase tracking-[0.16em] text-aubergine/75"
              id="technologies-titre"
            >
              Technologies
            </h2>
            <ul className="mt-4 flex flex-wrap gap-3">
              {projet.technologies.map(({ technologie }) => (
                <li
                  className="rounded-full border border-aubergine/15 bg-white/60 px-4 py-2 text-sm text-aubergine"
                  key={technologie.nom}
                >
                  {technologie.nom}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {projet.images.filter(
          (image) => image.url !== projet.imagePrincipale,
        ).length > 0 ? (
          <section
            aria-labelledby="galerie-titre"
            className="border-t border-aubergine/15 py-8"
          >
            <h2
              className="font-serif text-2xl text-aubergine"
              id="galerie-titre"
            >
              Captures d&apos;écran
            </h2>
            <ul className="mt-6 grid gap-5 sm:grid-cols-2">
              {projet.images
                .filter((image) => image.url !== projet.imagePrincipale)
                .map((image) => (
                  <li
                    className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-lilas/50"
                    key={image.url}
                  >
                    <Image
                      alt={image.texteAlt?.trim() || projet.titre}
                      className="object-cover"
                      fill
                      sizes="(max-width: 640px) 100vw, 50vw"
                      src={image.url}
                    />
                  </li>
                ))}
            </ul>
          </section>
        ) : null}

        {projet.lienGithub || projet.lienDemo ? (
          <nav
            aria-label="Liens du projet"
            className="flex flex-wrap gap-4 border-t border-aubergine/15 pt-8"
          >
            {projet.lienGithub ? (
              <a
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-aubergine/25 px-6 py-3 text-sm font-medium text-aubergine transition-colors hover:border-violet hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet"
                href={projet.lienGithub}
                rel="noreferrer"
                target="_blank"
              >
                Code source
                <span className="sr-only"> (ouvre un nouvel onglet)</span>
              </a>
            ) : null}
            {projet.lienDemo ? (
              <a
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-violet px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-aubergine focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet"
                href={projet.lienDemo}
                rel="noreferrer"
                target="_blank"
              >
                Démonstration
                <span className="sr-only"> (ouvre un nouvel onglet)</span>
              </a>
            ) : null}
          </nav>
        ) : null}
      </article>
    </Conteneur>
  );
}
