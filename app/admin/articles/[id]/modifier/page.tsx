import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { io } from "next/cache";
import Conteneur from "@/components/Conteneur";
import FormulaireArticle from "@/components/admin/FormulaireArticle";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Modifier un article",
};

export const instant = false;

export default async function ModifierArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await io();
  const { id } = await params;
  const article = await prisma.article.findUnique({ where: { id } });
  if (!article) notFound();

  return (
    <Conteneur className="py-12 sm:py-16">
      <header className="mb-10">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-aubergine/70">
          Administration / Articles
        </p>
        <h1 className="mt-4 font-serif text-4xl tracking-[-0.03em] text-aubergine sm:text-5xl">
          Modifier un article<span className="text-violet">.</span>
        </h1>
      </header>
      <section
        aria-label="Formulaire de modification d'un article"
        className="max-w-3xl rounded-3xl border border-aubergine/10 bg-white/55 p-5 sm:p-8"
      >
        <FormulaireArticle article={article} />
      </section>
    </Conteneur>
  );
}
