import type { Metadata } from "next";
import { io } from "next/cache";
import Conteneur from "@/components/Conteneur";
import GestionParcours from "@/components/admin/GestionParcours";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Parcours",
};

export const instant = false;

export default async function ParcoursAdministrationPage() {
  await io();
  const etapes = await prisma.parcoursEtape.findMany({
    orderBy: [{ dateDebut: "desc" }, { createdAt: "desc" }],
    select: {
      id: true,
      type: true,
      titre: true,
      organisme: true,
      lieu: true,
      dateDebut: true,
      dateFin: true,
      enCours: true,
      description: true,
      visible: true,
    },
  });

  return (
    <Conteneur className="py-12 sm:py-16">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-aubergine/70">
          Administration / Contenu
        </p>
        <h1 className="mt-4 font-serif text-4xl tracking-[-0.03em] text-aubergine sm:text-5xl">
          Mon parcours<span className="text-violet">.</span>
        </h1>
      </header>
      <GestionParcours
        etapes={etapes.map((etape) => ({
          ...etape,
          dateDebut: etape.dateDebut.toISOString().slice(0, 10),
          dateFin: etape.dateFin?.toISOString().slice(0, 10) ?? "",
        }))}
      />
    </Conteneur>
  );
}
