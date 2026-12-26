import { Suspense } from "react";
import Link from "next/link";
import Conteneur from "@/components/Conteneur";
import CarteProjet from "@/components/CarteProjet";
import { prisma } from "@/lib/prisma";
import Apparition from "@/components/animations/Apparition";
import { lectureSecurisee } from "@/lib/securise";
import { filtreProjetPublie } from "@/lib/projets-publics";

export default function SectionProjets() {
  return (
    <Apparition>
      <section
        aria-labelledby="projets-titre"
        className="py-20 sm:py-28 lg:py-32"
      >
        <Conteneur>
          <p className="mb-6 font-mono text-xs uppercase tracking-[0.18em] text-aubergine sm:text-sm">
            02 / TRAVAIL SÉLECTIONNÉ
          </p>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
            <h2
              id="projets-titre"
              className="font-serif text-4xl leading-tight tracking-[-0.03em] text-encre sm:text-5xl lg:text-6xl"
            >
              Ce que je construis
              <span className="text-violet">.</span>
            </h2>
            <Link
              href="/projets"
              className="inline-flex rounded-sm font-medium text-aubergine underline decoration-aubergine/30 underline-offset-4 hover:text-violet hover:decoration-violet focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet"
            >
              Tous les projets
            </Link>
          </div>
          <Suspense fallback={<ChargementProjets />}>
            <ProjetsRecents />
          </Suspense>
        </Conteneur>
      </section>
    </Apparition>
  );
}

function ChargementProjets() {
  return (
    <p
      aria-live="polite"
      className="rounded-3xl border border-aubergine/10 bg-white/50 p-8 text-aubergine"
    >
      Chargement des projets…
    </p>
  );
}

async function ProjetsRecents() {
  const projets = await lectureSecurisee(
    () =>
      prisma.project.findMany({
        where: filtreProjetPublie(),
        orderBy: [{ dateRealisation: "desc" }, { ordre: "asc" }],
        take: 3,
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
      }),
    [],
  );

  if (projets.length === 0) {
    return (
      <div className="rounded-3xl border border-violet/20 bg-lilas p-8 sm:p-12">
        <p className="font-serif text-2xl text-aubergine sm:text-3xl">
          Mes projets arrivent bientôt.
        </p>
        <p className="mt-4 font-mono text-xs uppercase tracking-[0.16em] text-aubergine/75">
          Contenu provisoire
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {projets.map((projet, index) => (
        <Apparition decalage={index * 0.08} key={projet.slug}>
          <CarteProjet
            categorie={projet.categorie.nom}
            descriptionCourte={projet.descriptionCourte}
            imagePrincipaleAlt={
              projet.images.find((image) => image.url === projet.imagePrincipale)
                ?.texteAlt ?? null
            }
            imagePrincipale={projet.imagePrincipale || null}
            slug={projet.slug}
            technologies={projet.technologies.map(
              ({ technologie }) => technologie.nom,
            )}
            teinte={index}
            titre={projet.titre}
          />
        </Apparition>
      ))}
    </div>
  );
}
