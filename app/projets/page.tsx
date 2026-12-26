import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import Conteneur from "@/components/Conteneur";
import EnTetePage from "@/components/EnTetePage";
import CarteProjet from "@/components/CarteProjet";
import { prisma } from "@/lib/prisma";
import { absoluteUrl } from "@/lib/seo";
import Apparition from "@/components/animations/Apparition";
import { filtreProjetPublie } from "@/lib/projets-publics";

export const metadata: Metadata = {
  title: "Projets",
  alternates: { canonical: absoluteUrl("/projets") },
};

export const instant = false;

const projetsParPage = 9;
const uuidValide =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type ParametresRecherche = {
  categorie?: string | string[];
  technologie?: string | string[];
  page?: string | string[];
};

function premiereValeur(valeur: string | string[] | undefined): string {
  return Array.isArray(valeur) ? (valeur[0] ?? "") : (valeur ?? "");
}

function urlPage(
  numeroPage: number,
  categorie: string,
  technologie: string,
): string {
  const parametres = new URLSearchParams();
  if (categorie) parametres.set("categorie", categorie);
  if (technologie) parametres.set("technologie", technologie);
  if (numeroPage > 1) parametres.set("page", String(numeroPage));
  const chaine = parametres.toString();
  return chaine ? `/projets?${chaine}` : "/projets";
}

export default function ProjetsPage({
  searchParams,
}: {
  searchParams: Promise<ParametresRecherche>;
}) {
  return (
    <>
      <EnTetePage label="02 / TRAVAIL SÉLECTIONNÉ" titre="Mes projets" />
      <Suspense fallback={<ChargementProjets />}>
        <ListeProjets searchParams={searchParams} />
      </Suspense>
    </>
  );
}

function ChargementProjets() {
  return (
    <Conteneur>
      <p className="mb-20 rounded-3xl border border-aubergine/10 bg-white/50 p-8 text-aubergine sm:mb-28">
        Chargement des projets…
      </p>
    </Conteneur>
  );
}

async function ListeProjets({
  searchParams,
}: {
  searchParams: Promise<ParametresRecherche>;
}) {
  const recherche = await searchParams;
  const categorieBrute = premiereValeur(recherche.categorie);
  const technologieBrute = premiereValeur(recherche.technologie);
  const numeroBrut = Number(premiereValeur(recherche.page));
  const categorieInvalide = Boolean(
    categorieBrute && !uuidValide.test(categorieBrute),
  );
  const technologieInvalide = Boolean(
    technologieBrute && !uuidValide.test(technologieBrute),
  );
  const categorieId = categorieInvalide ? "" : categorieBrute;
  const technologieId = technologieInvalide ? "" : technologieBrute;
  const pageDemandee =
    Number.isSafeInteger(numeroBrut) && numeroBrut > 0 ? numeroBrut : 1;

  const [nombreProjetsPublies, categories, technologies, nombreResultats] =
    await Promise.all([
      prisma.project.count({ where: filtreProjetPublie() }),
      prisma.category.findMany({
        where: { projets: { some: { statut: "PUBLISHED" } } },
        orderBy: { nom: "asc" },
        select: { id: true, nom: true },
      }),
      prisma.technology.findMany({
        where: {
          projets: {
            some: { projet: { statut: "PUBLISHED" } },
          },
        },
        orderBy: { nom: "asc" },
        select: { id: true, nom: true },
      }),
      categorieInvalide || technologieInvalide
        ? Promise.resolve(0)
        : prisma.project.count({
            where: {
              ...filtreProjetPublie(),
              ...(categorieId ? { categorieId } : {}),
              ...(technologieId
                ? { technologies: { some: { technologieId } } }
                : {}),
            },
          }),
    ]);

  if (nombreProjetsPublies === 0) {
    return (
      <Conteneur>
        <section
          aria-labelledby="projets-arrivent"
          className="mb-20 rounded-3xl border border-violet/20 bg-lilas p-8 sm:mb-28 sm:p-12"
        >
          <h2
            className="font-serif text-2xl text-aubergine sm:text-3xl"
            id="projets-arrivent"
          >
            Mes projets arrivent bientôt.
          </h2>
        </section>
      </Conteneur>
    );
  }

  const nombrePages = Math.ceil(nombreResultats / projetsParPage);
  const pageCourante = Math.min(pageDemandee, Math.max(nombrePages, 1));
  const projets =
    nombreResultats > 0
      ? await prisma.project.findMany({
          where: {
            ...filtreProjetPublie(),
            ...(categorieId ? { categorieId } : {}),
            ...(technologieId
              ? { technologies: { some: { technologieId } } }
              : {}),
          },
          orderBy: [{ ordre: "asc" }, { dateRealisation: "desc" }],
          skip: (pageCourante - 1) * projetsParPage,
          take: projetsParPage,
          select: {
            slug: true,
            titre: true,
            descriptionCourte: true,
            imagePrincipale: true,
            images: {
              select: {
                url: true,
                texteAlt: true,
              },
            },
            categorie: { select: { nom: true } },
            technologies: {
              select: {
                technologie: { select: { nom: true } },
              },
            },
          },
        })
      : [];

  return (
    <Conteneur>
      <section aria-label="Filtres des projets" className="mb-10">
        <form
          action="/projets"
          className="grid gap-5 rounded-2xl border border-aubergine/10 bg-white/55 p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end sm:p-6"
          method="get"
        >
          <div>
            <label
              className="font-medium text-aubergine"
              htmlFor="filtre-categorie"
            >
              Catégorie
            </label>
            <select
              className="mt-2 min-h-12 w-full rounded-xl border border-aubergine/20 bg-fond px-4 py-3 text-encre focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
              defaultValue={categorieId}
              id="filtre-categorie"
              name="categorie"
            >
              <option value="">Toutes les catégories</option>
              {categories.map((categorie) => (
                <option key={categorie.id} value={categorie.id}>
                  {categorie.nom}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              className="font-medium text-aubergine"
              htmlFor="filtre-technologie"
            >
              Technologie
            </label>
            <select
              className="mt-2 min-h-12 w-full rounded-xl border border-aubergine/20 bg-fond px-4 py-3 text-encre focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
              defaultValue={technologieId}
              id="filtre-technologie"
              name="technologie"
            >
              <option value="">Toutes les technologies</option>
              {technologies.map((technologie) => (
                <option key={technologie.id} value={technologie.id}>
                  {technologie.nom}
                </option>
              ))}
            </select>
          </div>
          <button
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-violet px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-aubergine focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet"
            type="submit"
          >
            Filtrer
          </button>
        </form>
      </section>

      {projets.length === 0 ? (
        <section
          aria-labelledby="aucun-resultat"
          className="mb-20 rounded-3xl border border-aubergine/10 bg-white/55 p-8 sm:mb-28 sm:p-12"
        >
          <h2
            className="font-serif text-2xl text-aubergine sm:text-3xl"
            id="aucun-resultat"
          >
            Aucun projet ne correspond à ces filtres.
          </h2>
          <p className="mt-4 text-aubergine/80">
            Modifiez vos critères ou affichez tous les projets.
          </p>
          <Link
            className="mt-6 inline-flex min-h-11 items-center rounded-sm font-medium text-aubergine underline underline-offset-4 hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet"
            href="/projets"
          >
            Réinitialiser les filtres
          </Link>
        </section>
      ) : (
        <>
          <div className="mb-20 grid gap-6 sm:grid-cols-2 lg:mb-28 lg:grid-cols-3">
            {projets.map((projet, index) => (
              <Apparition decalage={index * 0.08} key={projet.slug}>
                <CarteProjet
                  categorie={projet.categorie.nom}
                  descriptionCourte={projet.descriptionCourte}
                  imagePrincipaleAlt={
                    projet.images.find(
                      (image) => image.url === projet.imagePrincipale,
                    )?.texteAlt ?? null
                  }
                  imagePrincipale={projet.imagePrincipale || null}
                  slug={projet.slug}
                  technologies={projet.technologies.map(
                    ({ technologie }) => technologie.nom,
                  )}
                  teinte={(pageCourante - 1) * projetsParPage + index}
                  titre={projet.titre}
                />
              </Apparition>
            ))}
          </div>
          {nombrePages > 1 ? (
            <nav
              aria-label="Pagination des projets"
              className="mb-20 flex flex-wrap items-center justify-center gap-3"
            >
              {pageCourante > 1 ? (
                <Link
                  className="inline-flex min-h-11 items-center rounded-full border border-aubergine/20 px-4 text-sm font-medium text-aubergine hover:border-violet hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                  href={urlPage(
                    pageCourante - 1,
                    categorieBrute,
                    technologieBrute,
                  )}
                >
                  Projets précédents
                </Link>
              ) : null}
              <p aria-live="polite" className="px-2 text-sm text-aubergine">
                Page {pageCourante} sur {nombrePages}
              </p>
              {pageCourante < nombrePages ? (
                <Link
                  className="inline-flex min-h-11 items-center rounded-full border border-aubergine/20 px-4 text-sm font-medium text-aubergine hover:border-violet hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                  href={urlPage(
                    pageCourante + 1,
                    categorieBrute,
                    technologieBrute,
                  )}
                >
                  Projets suivants
                </Link>
              ) : null}
            </nav>
          ) : null}
        </>
      )}
    </Conteneur>
  );
}
