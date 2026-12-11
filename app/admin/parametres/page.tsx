import type { Metadata } from "next";
import { io } from "next/cache";
import Conteneur from "@/components/Conteneur";
import FormulaireParametres from "@/components/admin/FormulaireParametres";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Paramètres",
};

export const instant = false;

export default async function ParametresAdministrationPage() {
  await io();
  const parametres = await prisma.settings.findUnique({
    where: { id: "principal" },
  });

  return (
    <Conteneur className="py-12 sm:py-16">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-aubergine/70">
          Administration / Configuration
        </p>
        <h1 className="mt-4 font-serif text-4xl tracking-[-0.03em] text-aubergine sm:text-5xl">
          Paramètres du site<span className="text-violet">.</span>
        </h1>
      </header>
      <FormulaireParametres
        description={
          parametres?.description ??
          "Portfolio d'étudiant en informatique de gestion."
        }
        titreSite={parametres?.titreSite ?? "Yannick | Portfolio"}
      />
    </Conteneur>
  );
}
