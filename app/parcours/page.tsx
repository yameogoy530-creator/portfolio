import type { Metadata } from "next";
import { io } from "next/cache";
import Conteneur from "@/components/Conteneur";
import EnTetePage from "@/components/EnTetePage";
import { prisma } from "@/lib/prisma";
import { absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Parcours",
  alternates: { canonical: absoluteUrl("/parcours") },
};

export const instant = false;

const typesEtape = {
  FORMATION: {
    libelle: "Formation",
    couleur: "bg-violet",
  },
  EXPERIENCE: {
    libelle: "Expérience",
    couleur: "bg-sauge",
  },
  REALISATION: {
    libelle: "Réalisation",
    couleur: "bg-ocre",
  },
} as const;

function formaterMoisAnnee(date: Date): string {
  return new Intl.DateTimeFormat("fr-FR", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export default async function ParcoursPage() {
  await io();
  const etapes = await prisma.parcoursEtape.findMany({
    where: { visible: true },
    orderBy: [{ dateDebut: "desc" }, { createdAt: "desc" }],
    select: {
      id: true,
      type: true,
      titre: true,
      organisme: true,
      lieu: true,
      dateDebut: true,
      dateFin: true,
      enCours: true,
      description: true,
    },
  });

  return (
    <>
      <EnTetePage label="04 / PARCOURS" titre="Mon parcours" />
      <Conteneur>
        <section
          aria-label="Étapes de mon parcours"
          className="mb-20 sm:mb-28"
        >
          {etapes.length === 0 ? (
            <p className="rounded-2xl border border-aubergine/10 bg-white/60 p-8 text-aubergine">
              Parcours à venir.
            </p>
          ) : (
            <ol className="ml-1 space-y-10 border-l border-violet/30 pl-6 sm:ml-2 sm:pl-8">
              {etapes.map((etape) => {
                const type = typesEtape[etape.type];

                return (
                  <li className="relative py-1" key={etape.id}>
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[31px] top-2 h-3 w-3 rounded-full ${type.couleur} ring-4 ring-fond sm:-left-[39px]`}
                    />
                    <p className="font-mono text-xs uppercase tracking-[0.14em] text-aubergine/75">
                      {type.libelle}
                    </p>
                    <h2 className="mt-2 font-serif text-xl leading-7 text-aubergine sm:text-2xl">
                      {etape.titre}
                    </h2>
                    {etape.organisme || etape.lieu ? (
                      <p className="mt-2 text-sm text-aubergine/80">
                        {[etape.organisme, etape.lieu]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    ) : null}
                    <p className="mt-2 text-sm font-medium text-aubergine">
                      <time dateTime={etape.dateDebut.toISOString()}>
                        {formaterMoisAnnee(etape.dateDebut)}
                      </time>
                      {etape.enCours ? (
                        <> – en cours</>
                      ) : etape.dateFin ? (
                        <>
                          {" – "}
                          <time dateTime={etape.dateFin.toISOString()}>
                            {formaterMoisAnnee(etape.dateFin)}
                          </time>
                        </>
                      ) : null}
                    </p>
                    {etape.description ? (
                      <p className="mt-3 max-w-2xl whitespace-pre-line leading-7 text-aubergine/85">
                        {etape.description}
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </Conteneur>
    </>
  );
}
