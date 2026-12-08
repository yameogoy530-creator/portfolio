import type { Metadata } from "next";
import Conteneur from "@/components/Conteneur";
import EnTetePage from "@/components/EnTetePage";

export const metadata: Metadata = {
  title: "Compétences",
};

const statuts = [
  { nom: "Maîtrisé", couleur: "bg-sauge" },
  { nom: "En pratique", couleur: "bg-ocre" },
  { nom: "En apprentissage", couleur: "bg-violet" },
];

export default function CompetencesPage() {
  return (
    <>
      <EnTetePage label="05 / COMPÉTENCES" titre="Mes bases solides" />
      <Conteneur>
        <section aria-label="Compétences" className="mb-20 sm:mb-28">
          <ul
            aria-label="Légende des statuts"
            className="mb-10 flex flex-wrap gap-x-6 gap-y-3"
          >
            {statuts.map((statut) => (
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

          <div className="rounded-3xl border border-aubergine/10 bg-white/40 p-6 sm:p-8">
            <h2
              id="developpement-web"
              className="font-serif text-2xl text-aubergine sm:text-3xl"
            >
              Développement web
            </h2>
            <ul
              aria-labelledby="developpement-web"
              className="mt-5 divide-y divide-aubergine/10"
            >
              <li className="flex flex-wrap items-center justify-between gap-3 py-4">
                <span className="font-medium text-encre">Next.js</span>
                <span className="rounded-full bg-violet/10 px-3 py-1 text-sm text-aubergine">
                  En apprentissage
                </span>
              </li>
            </ul>
          </div>

          <p className="mt-8 font-mono text-xs uppercase tracking-[0.16em] text-aubergine/75">
            Liste complète bientôt — Contenu provisoire
          </p>
        </section>
      </Conteneur>
    </>
  );
}
