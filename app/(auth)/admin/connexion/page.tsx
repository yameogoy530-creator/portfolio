import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import Conteneur from "@/components/Conteneur";
import FormulaireConnexion from "@/components/admin/FormulaireConnexion";
import { auth } from "@/auth";

export const metadata: Metadata = {
  title: "Connexion administrateur",
  robots: {
    index: false,
    follow: false,
  },
};

export const instant = false;

export default function ConnexionAdministrationPage() {
  return (
    <Conteneur className="py-16 sm:py-24">
      <Suspense fallback={null}>
        <ConnexionContenu />
      </Suspense>
    </Conteneur>
  );
}

async function ConnexionContenu() {
  await io();
  const session = await auth();

  if (session) {
    redirect("/admin");
  }

  return (
    <section
      aria-labelledby="connexion-titre"
      className="mx-auto max-w-lg"
    >
      <p className="mb-6 font-mono text-xs uppercase tracking-[0.18em] text-aubergine/75 sm:text-sm">
        Espace réservé
      </p>
      <h1
        id="connexion-titre"
        className="font-serif text-4xl leading-tight tracking-[-0.03em] text-encre sm:text-6xl"
      >
        Connexion
        <span className="text-violet">.</span>
      </h1>
      <div className="mt-8 rounded-3xl border border-aubergine/10 bg-white/40 p-6 sm:p-8">
        <FormulaireConnexion />
      </div>
    </section>
  );
}
