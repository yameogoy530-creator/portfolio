import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import Conteneur from "@/components/Conteneur";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Administration",
  robots: {
    index: false,
    follow: false,
  },
};

export const instant = false;

export default function AdministrationPage() {
  return (
    <Suspense fallback={null}>
      <AdministrationContenu />
    </Suspense>
  );
}

async function AdministrationContenu() {
  await io();
  const session = await auth();

  if (!session) {
    redirect("/admin/connexion");
  }

  const [
    projetsTotal,
    projetsPublies,
    projetsBrouillons,
    competences,
    articles,
    messages,
    messagesNonLus,
  ] = await Promise.all([
      prisma.project.count(),
      prisma.project.count({ where: { statut: "PUBLISHED" } }),
      prisma.project.count({ where: { statut: "DRAFT" } }),
      prisma.skill.count(),
      prisma.article.count(),
      prisma.message.count(),
      prisma.message.count({ where: { lu: false } }),
    ]);

  const statistiques = [
    { libelle: "Projets au total", valeur: projetsTotal },
    { libelle: "Projets publiés", valeur: projetsPublies },
    { libelle: "Brouillons", valeur: projetsBrouillons },
    { libelle: "Compétences", valeur: competences },
    { libelle: "Articles", valeur: articles },
    { libelle: "Messages", valeur: messages },
    { libelle: "Messages non lus", valeur: messagesNonLus },
  ];

  return (
    <Conteneur className="py-12 sm:py-16">
      <section
        aria-labelledby="administration-titre"
        className="mx-auto max-w-5xl"
      >
        <p className="mb-6 font-mono text-xs uppercase tracking-[0.18em] text-aubergine/75 sm:text-sm">
          Administration
        </p>
        <h1
          id="administration-titre"
          className="font-serif text-4xl leading-tight tracking-[-0.03em] text-encre sm:text-6xl"
        >
          Bienvenue dans l&apos;administration
          <span className="text-violet">.</span>
        </h1>
        <h2 className="mt-12 font-serif text-2xl text-aubergine">
          Vue d&apos;ensemble
        </h2>
        <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {statistiques.map((statistique) => (
            <div
              className="rounded-2xl border border-aubergine/10 bg-white/65 p-6"
              key={statistique.libelle}
            >
              <dt className="text-sm text-aubergine/75">
                {statistique.libelle}
              </dt>
              <dd className="mt-3 font-serif text-4xl text-aubergine">
                {statistique.valeur}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </Conteneur>
  );
}
