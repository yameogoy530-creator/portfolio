import type { Metadata } from "next";
import Conteneur from "@/components/Conteneur";
import EnTetePage from "@/components/EnTetePage";

export const metadata: Metadata = {
  title: "Parcours",
};

export default function ParcoursPage() {
  return (
    <>
      <EnTetePage label="04 / PARCOURS" titre="Mon parcours" />
      <Conteneur>
        <section aria-label="Étape du parcours" className="mb-20 sm:mb-28">
          <ol className="border-l border-violet/30 pl-6 sm:pl-8">
            <li className="relative py-1">
              <span
                aria-hidden="true"
                className="absolute -left-[31px] top-2 h-3 w-3 rounded-full bg-violet ring-4 ring-fond sm:-left-[39px]"
              />
              <p className="text-lg font-medium leading-7 text-aubergine sm:text-xl">
                Informatique de gestion — Bac+2 (en cours)
              </p>
            </li>
          </ol>
          <p className="mt-8 font-mono text-xs uppercase tracking-[0.16em] text-aubergine/75">
            Contenu provisoire
          </p>
        </section>
      </Conteneur>
    </>
  );
}
