"use client";

import Conteneur from "@/components/Conteneur";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <Conteneur className="py-20 sm:py-28">
      <section aria-labelledby="erreur-titre">
        <h1
          className="font-serif text-4xl tracking-[-0.03em] text-aubergine sm:text-5xl"
          id="erreur-titre"
        >
          Une erreur est survenue<span className="text-violet">.</span>
        </h1>
        <p className="mt-5 max-w-xl leading-7 text-aubergine">
          La page n&apos;a pas pu s&apos;afficher. Veuillez réessayer.
        </p>
        <button
          className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-violet px-6 py-3 text-sm font-medium text-white hover:bg-aubergine"
          onClick={retry}
          type="button"
        >
          Réessayer
        </button>
      </section>
    </Conteneur>
  );
}
