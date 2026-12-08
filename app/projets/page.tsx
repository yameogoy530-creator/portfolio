import type { Metadata } from "next";
import Conteneur from "@/components/Conteneur";
import EnTetePage from "@/components/EnTetePage";

export const metadata: Metadata = {
  title: "Projets",
};

export default function ProjetsPage() {
  return (
    <>
      <EnTetePage label="02 / TRAVAIL SÉLECTIONNÉ" titre="Mes projets" />
      <Conteneur>
        <section
          aria-labelledby="projets-arrivent"
          className="mb-20 rounded-3xl border border-violet/20 bg-lilas p-8 sm:mb-28 sm:p-12"
        >
          <h2
            id="projets-arrivent"
            className="font-serif text-2xl text-aubergine sm:text-3xl"
          >
            Mes projets arrivent bientôt.
          </h2>
          <p className="mt-4 leading-7 text-aubergine">
            Les filtres par catégorie et technologie seront ajoutés avec la
            base de données.
          </p>
          <p className="mt-6 font-mono text-xs uppercase tracking-[0.16em] text-aubergine/75">
            Contenu provisoire
          </p>
        </section>
      </Conteneur>
    </>
  );
}
