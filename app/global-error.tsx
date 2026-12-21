"use client";

import "./globals.css";
import { NOM_MARQUE } from "@/lib/marque";

export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="fr">
      <head>
        <title>Erreur — {NOM_MARQUE}</title>
      </head>
      <body
        className="min-h-screen bg-fond text-encre"
        style={{ fontFamily: "Arial, sans-serif" }}
      >
        <main className="mx-auto flex min-h-screen w-full max-w-[1200px] items-center px-5 py-20 sm:px-8 lg:px-10">
          <section aria-labelledby="erreur-globale-titre">
            <h1
              className="font-serif text-4xl tracking-[-0.03em] text-aubergine sm:text-5xl"
              id="erreur-globale-titre"
              style={{ fontFamily: "Georgia, serif" }}
            >
              Une erreur est survenue
              <span className="text-violet">.</span>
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
        </main>
      </body>
    </html>
  );
}
