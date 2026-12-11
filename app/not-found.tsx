import Link from "next/link";
import Conteneur from "@/components/Conteneur";

export default function NotFound() {
  return (
    <Conteneur className="py-20 sm:py-28">
      <section aria-labelledby="page-introuvable">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-aubergine/70">
          Erreur 404
        </p>
        <h1
          className="mt-4 font-serif text-4xl tracking-[-0.03em] text-aubergine sm:text-5xl"
          id="page-introuvable"
        >
          Page introuvable<span className="text-violet">.</span>
        </h1>
        <Link
          className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-violet px-6 py-3 text-sm font-medium text-white hover:bg-aubergine"
          href="/"
        >
          Retour à l&apos;accueil
        </Link>
      </section>
    </Conteneur>
  );
}
