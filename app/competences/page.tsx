import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import Conteneur from "@/components/Conteneur";
import EnTetePage from "@/components/EnTetePage";
import { prisma } from "@/lib/prisma";
import { absoluteUrl } from "@/lib/seo";
import Apparition from "@/components/animations/Apparition";

export const metadata: Metadata = {
  title: "Compétences",
  alternates: { canonical: absoluteUrl("/competences") },
};

export const instant = false;

const statuts = {
  MAITRISE: { nom: "Maîtrisé", couleur: "bg-sauge" },
  EN_PRATIQUE: { nom: "En pratique", couleur: "bg-ocre" },
  EN_APPRENTISSAGE: { nom: "En apprentissage", couleur: "bg-violet" },
} as const;

const legendesStatuts = [
  { nom: "Maîtrisé", couleur: "bg-sauge" },
  { nom: "En pratique", couleur: "bg-ocre" },
  { nom: "En apprentissage", couleur: "bg-violet" },
];

export default function CompetencesPage() {
  return (
    <>
      <EnTetePage label="05 / COMPÉTENCES" titre="Mes bases solides" />
      <Suspense fallback={<ChargementCompetences />}>
        <ListeCompetences />
      </Suspense>
    </>
  );
}

function ChargementCompetences() {
  return (
    <Conteneur>
      <p className="mb-20 rounded-3xl border border-aubergine/10 bg-white/50 p-8 text-aubergine sm:mb-28">
        Chargement des compétences…
      </p>
    </Conteneur>
  );
}

async function ListeCompetences() {
  await io();
  const competences = await prisma.skill.findMany({
    orderBy: [{ categorie: { nom: "asc" } }, { ordre: "asc" }, { nom: "asc" }],
    select: {
      id: true,
      nom: true,
      statut: true,
      categorie: { select: { nom: true } },
    },
  });

  const groupes = new Map<
    string,
    (typeof competences)[number][]
  >();
  for (const competence of competences) {
    const groupe = groupes.get(competence.categorie.nom) ?? [];
    groupe.push(competence);
    groupes.set(competence.categorie.nom, groupe);
  }

  return (
    <Conteneur>
      <section aria-label="Compétences" className="mb-20 sm:mb-28">
        <ul
          aria-label="Légende des statuts"
          className="mb-10 flex flex-wrap gap-x-6 gap-y-3"
        >
          {legendesStatuts.map((statut) => (
            <li
              key={statut.nom}
              className="inline-flex items-center gap-2 text-sm text-aubergine"
            >
              <span
                aria-hidden="true"
                className={`h-3 w-3 rounded-full ${statut.couleur}`}
              />
              {statut.nom}
            </li>
          ))}
        </ul>

        {competences.length === 0 ? (
          <p className="rounded-3xl border border-aubergine/10 bg-white/50 p-8 text-aubergine">
            Liste complète bientôt
          </p>
        ) : (
          <div className="space-y-6">
            {Array.from(groupes.entries()).map(([categorie, elements], index) => (
              <Apparition decalage={index * 0.08} key={categorie}>
                <section
                  aria-labelledby={`competences-${elements[0].id}`}
                  className="rounded-3xl border border-aubergine/10 bg-white/40 p-6 sm:p-8"
                >
                  <h2
                    className="font-serif text-2xl text-aubergine sm:text-3xl"
                    id={`competences-${elements[0].id}`}
                  >
                    {categorie}
                  </h2>
                  <ul className="mt-5 divide-y divide-aubergine/10">
                    {elements.map((competence) => {
                      const statut = statuts[competence.statut];
                      return (
                        <li
                          className="flex flex-wrap items-center justify-between gap-3 py-4"
                          key={competence.id}
                        >
                          <span className="font-medium text-encre">
                            {competence.nom}
                          </span>
                          <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-sm text-aubergine">
                            <span
                              aria-hidden="true"
                              className={`h-2.5 w-2.5 rounded-full ${statut.couleur}`}
                            />
                            {statut.nom}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              </Apparition>
            ))}
          </div>
        )}
      </section>
    </Conteneur>
  );
}
