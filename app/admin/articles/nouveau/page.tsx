import type { Metadata } from "next";
import Conteneur from "@/components/Conteneur";
import FormulaireArticle from "@/components/admin/FormulaireArticle";

export const metadata: Metadata = {
  title: "Nouvel article",
};

export const instant = false;

export default function NouvelArticlePage() {
  return (
    <Conteneur className="py-12 sm:py-16">
      <header className="mb-10">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-aubergine/70">
          Administration / Articles
        </p>
        <h1 className="mt-4 font-serif text-4xl tracking-[-0.03em] text-aubergine sm:text-5xl">
          Ajouter un article<span className="text-violet">.</span>
        </h1>
      </header>
      <section
        aria-label="Formulaire de création d'un article"
        className="max-w-3xl rounded-3xl border border-aubergine/10 bg-white/55 p-5 sm:p-8"
      >
        <FormulaireArticle />
      </section>
    </Conteneur>
  );
}
