import Link from "next/link";
import Conteneur from "@/components/Conteneur";

export default function SectionProjets() {
  return (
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
        <div className="rounded-3xl border border-violet/20 bg-lilas p-8 sm:p-12">
          <p className="font-serif text-2xl text-aubergine sm:text-3xl">
            Mes projets arrivent bientôt.
          </p>
          <p className="mt-4 font-mono text-xs uppercase tracking-[0.16em] text-aubergine/75">
            Contenu provisoire
          </p>
        </div>
      </Conteneur>
    </section>
  );
}
