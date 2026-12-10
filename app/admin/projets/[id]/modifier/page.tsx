import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { io } from "next/cache";
import Conteneur from "@/components/Conteneur";
import FormulaireProjet from "@/components/admin/FormulaireProjet";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Modifier un projet",
};

export const instant = false;

export default async function ModifierProjetPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await io();
  const { id } = await params;
  const [projet, categories] = await Promise.all([
    prisma.project.findUnique({
      where: { id },
      include: {
        images: {
          orderBy: { ordre: "asc" },
          select: {
            id: true,
            url: true,
            texteAlt: true,
            ordre: true,
          },
        },
        technologies: {
          include: {
            technologie: {
              select: { nom: true },
            },
          },
        },
      },
    }),
    prisma.category.findMany({
      orderBy: { nom: "asc" },
      select: { id: true, nom: true },
    }),
  ]);

  if (!projet) {
    notFound();
  }

  return (
    <Conteneur className="py-12 sm:py-16">
      <header className="mb-10">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-aubergine/70">
          Administration / Projets
        </p>
        <h1 className="mt-4 font-serif text-4xl tracking-[-0.03em] text-aubergine sm:text-5xl">
          Modifier un projet<span className="text-violet">.</span>
        </h1>
      </header>
      <section
        aria-label="Formulaire de modification d'un projet"
        className="max-w-3xl rounded-3xl border border-aubergine/10 bg-white/55 p-5 sm:p-8"
      >
        <FormulaireProjet
          categories={categories}
          projet={{
            id: projet.id,
            titre: projet.titre,
            imagePrincipale: projet.imagePrincipale,
            images: projet.images,
            slug: projet.slug,
            descriptionCourte: projet.descriptionCourte,
            descriptionDetaillee: projet.descriptionDetaillee,
            categorieId: projet.categorieId,
            technologies: projet.technologies.map(
              ({ technologie }) => technologie.nom,
            ),
            lienGithub: projet.lienGithub ?? "",
            lienDemo: projet.lienDemo ?? "",
            dateRealisation: projet.dateRealisation.toISOString().slice(0, 10),
            ordre: projet.ordre,
            statut: projet.statut,
          }}
        />
      </section>
    </Conteneur>
  );
}
