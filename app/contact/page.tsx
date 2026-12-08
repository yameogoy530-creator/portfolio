import type { Metadata } from "next";
import Conteneur from "@/components/Conteneur";
import EnTetePage from "@/components/EnTetePage";
import FormulaireContact from "@/components/FormulaireContact";

export const metadata: Metadata = {
  title: "Contact",
};

export default function ContactPage() {
  return (
    <>
      <EnTetePage label="06 / CONTACT" titre="Parlons-en" />
      <Conteneur>
        <div className="mb-20 grid gap-12 sm:mb-28 lg:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)] lg:gap-16">
          <section aria-label="Formulaire de contact">
            <FormulaireContact />
          </section>

          <aside
            aria-labelledby="liens-titre"
            className="border-t border-aubergine/15 pt-8 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0"
          >
            <h2
              id="liens-titre"
              className="font-serif text-2xl text-aubergine sm:text-3xl"
            >
              Liens
            </h2>
            <p className="mt-4 leading-7 text-aubergine">
              Liens bientôt disponibles
            </p>
          </aside>
        </div>
      </Conteneur>
    </>
  );
}
