import type { Metadata } from "next";
import { io } from "next/cache";
import Conteneur from "@/components/Conteneur";
import GestionCompetences from "@/components/admin/GestionCompetences";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Compétences",
};

export const instant = false;

export default async function CompetencesAdministrationPage() {
  await io();
  const [competences, categories] = await Promise.all([
    prisma.skill.findMany({
      orderBy: [{ categorie: { nom: "asc" } }, { ordre: "asc" }, { nom: "asc" }],
      select: {
        id: true,
        nom: true,
        statut: true,
        ordre: true,
        categorie: { select: { id: true, nom: true } },
      },
    }),
    prisma.category.findMany({
      orderBy: { nom: "asc" },
      select: { id: true, nom: true },
    }),
  ]);

  return (
    <Conteneur className="py-12 sm:py-16">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-aubergine/70">
          Administration / Contenu
        </p>
        <h1 className="mt-4 font-serif text-4xl tracking-[-0.03em] text-aubergine sm:text-5xl">
          Mes compétences<span className="text-violet">.</span>
        </h1>
      </header>
      <GestionCompetences categories={categories} competences={competences} />
    </Conteneur>
  );
}
