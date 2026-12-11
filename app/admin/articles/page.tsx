import type { Metadata } from "next";
import Link from "next/link";
import { io } from "next/cache";
import Conteneur from "@/components/Conteneur";
import ConfirmationSuppressionArticle from "@/components/admin/ConfirmationSuppressionArticle";
import { changerStatutArticle } from "@/app/admin/articles/actions";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Articles",
};

export const instant = false;

const messagesResultat: Record<string, string> = {
  suppression: "L'article a été supprimé.",
  publication: "L'article a été publié.",
  brouillon: "L'article est maintenant enregistré en brouillon.",
  erreur: "L'opération a échoué. Vérifiez l'article et réessayez.",
};

function dateFrancaise(date: Date): string {
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default async function ArticlesAdministrationPage({
  searchParams,
}: {
  searchParams: Promise<{ resultat?: string }>;
}) {
  await io();
  const [{ resultat }, articles] = await Promise.all([
    searchParams,
    prisma.article.findMany({
      orderBy: [{ updatedAt: "desc" }, { titre: "asc" }],
      select: {
        id: true,
        titre: true,
        statut: true,
        datePublication: true,
        updatedAt: true,
      },
    }),
  ]);

  return (
    <Conteneur className="py-12 sm:py-16">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-aubergine/70">
            Administration / Contenu
          </p>
          <h1 className="mt-4 font-serif text-4xl tracking-[-0.03em] text-aubergine sm:text-5xl">
            Articles<span className="text-violet">.</span>
          </h1>
        </div>
        <Link
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-violet px-6 py-3 text-sm font-medium text-white hover:bg-aubergine focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet"
          href="/admin/articles/nouveau"
        >
          Ajouter un article
        </Link>
      </header>

      {resultat && messagesResultat[resultat] ? (
        <p
          aria-live="polite"
          className={`mt-8 rounded-xl border px-4 py-3 text-sm ${
            resultat === "erreur"
              ? "border-red-800/20 bg-red-50 text-red-900"
              : "border-green-800/20 bg-green-50 text-green-900"
          }`}
          role={resultat === "erreur" ? "alert" : "status"}
        >
          {messagesResultat[resultat]}
        </p>
      ) : null}

      {articles.length === 0 ? (
        <p className="mt-10 rounded-2xl border border-aubergine/10 bg-white/60 p-8 text-aubergine">
          Aucun article pour l&apos;instant.
        </p>
      ) : (
        <div className="mt-10 overflow-x-auto rounded-2xl border border-aubergine/10 bg-white/65">
          <table className="w-full min-w-[700px] border-collapse text-left text-sm">
            <thead className="bg-lilas/45 text-aubergine">
              <tr>
                <th className="px-5 py-4 font-medium" scope="col">Titre</th>
                <th className="px-5 py-4 font-medium" scope="col">Statut</th>
                <th className="px-5 py-4 font-medium" scope="col">Date</th>
                <th className="px-5 py-4 font-medium" scope="col">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-aubergine/10">
              {articles.map((article) => (
                <tr key={article.id}>
                  <th className="px-5 py-4 font-medium text-aubergine" scope="row">
                    {article.titre}
                  </th>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                        article.statut === "PUBLISHED"
                          ? "bg-sauge text-aubergine"
                          : "bg-ocre/25 text-aubergine"
                      }`}
                    >
                      {article.statut === "PUBLISHED" ? "Publié" : "Brouillon"}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-aubergine">
                    {article.datePublication
                      ? dateFrancaise(article.datePublication)
                      : `Modifié le ${dateFrancaise(article.updatedAt)}`}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap items-center gap-1">
                      <Link
                        className="min-h-10 rounded-full px-3 py-2 font-medium text-violet hover:bg-lilas/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                        href={`/admin/articles/${article.id}/modifier`}
                      >
                        Modifier
                      </Link>
                      <form action={changerStatutArticle}>
                        <input name="id" type="hidden" value={article.id} />
                        <button
                          className="min-h-10 rounded-full px-3 py-2 font-medium text-aubergine hover:bg-lilas/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                          name="statut"
                          type="submit"
                          value={
                            article.statut === "PUBLISHED" ? "DRAFT" : "PUBLISHED"
                          }
                        >
                          {article.statut === "PUBLISHED" ? "Dépublier" : "Publier"}
                        </button>
                      </form>
                      <ConfirmationSuppressionArticle
                        id={article.id}
                        titre={article.titre}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Conteneur>
  );
}
