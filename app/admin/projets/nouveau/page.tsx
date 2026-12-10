import type { Metadata } from "next";
import { io } from "next/cache";
import Conteneur from "@/components/Conteneur";
import FormulaireProjet from "@/components/admin/FormulaireProjet";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Nouveau projet",
};

export const instant = false;

export default async function NouveauProjetPage() {
  await io();
  const categories = await prisma.category.findMany({
    orderBy: { nom: "asc" },
    select: { id: true, nom: true },
  });

  return (
    <Conteneur className="py-12 sm:py-16">
      <header className="mb-10">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-aubergine/70">
          Administration / Projets
        </p>
        <h1 className="mt-4 font-serif text-4xl tracking-[-0.03em] text-aubergine sm:text-5xl">
          Ajouter un projet<span className="text-violet">.</span>
        </h1>
        <p className="mt-4 max-w-2xl leading-7 text-aubergine/80">
          Les liens vers GitHub et la démonstration sont facultatifs. Vous
          pourrez ajouter les images après l&apos;enregistrement initial.
        </p>
      </header>
      <section
        aria-label="Formulaire de création d'un projet"
        className="max-w-3xl rounded-3xl border border-aubergine/10 bg-white/55 p-5 sm:p-8"
      >
        <FormulaireProjet categories={categories} />
      </section>
    </Conteneur>
  );
}
