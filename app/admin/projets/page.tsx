import type { Metadata } from "next";
import Link from "next/link";
import { io } from "next/cache";
import Conteneur from "@/components/Conteneur";
import ConfirmationSuppressionProjet from "@/components/admin/ConfirmationSuppressionProjet";
import { changerStatutProjet } from "@/app/admin/projets/actions";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Projets",
};

export const instant = false;

const messagesResultat: Record<string, string> = {
  suppression: "Le projet a été supprimé.",
  publication: "Le projet a été publié.",
  brouillon: "Le projet a été dépublié et enregistré en brouillon.",
  erreur: "L'opération a échoué. Vérifiez le projet et réessayez.",
};

export default async function ProjetsAdministrationPage({
  searchParams,
}: {
  searchParams: Promise<{ resultat?: string }>;
}) {
  await io();
  const [{ resultat }, projets] = await Promise.all([
    searchParams,
    prisma.project.findMany({
      include: {
        categorie: {
          select: { nom: true },
        },
      },
      orderBy: [{ ordre: "asc" }, { createdAt: "desc" }],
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
            Mes projets<span className="text-violet">.</span>
          </h1>
        </div>
        <Link
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-violet px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-aubergine focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet"
          href="/admin/projets/nouveau"
        >
          Ajouter un projet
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

      {projets.length === 0 ? (
        <p className="mt-10 rounded-2xl border border-aubergine/10 bg-white/60 p-8 text-aubergine">
          Aucun projet pour l&apos;instant
        </p>
      ) : (
        <div className="mt-10 overflow-x-auto rounded-2xl border border-aubergine/10 bg-white/65">
          <table className="w-full min-w-[850px] border-collapse text-left text-sm">
            <thead className="bg-lilas/45 text-aubergine">
              <tr>
                <th className="px-5 py-4 font-medium" scope="col">
                  Titre
                </th>
                <th className="px-5 py-4 font-medium" scope="col">
                  Statut
                </th>
                <th className="px-5 py-4 font-medium" scope="col">
                  Catégorie
                </th>
                <th className="px-5 py-4 font-medium" scope="col">
                  Ordre
                </th>
                <th className="px-5 py-4 font-medium" scope="col">
                  Date
                </th>
                <th className="px-5 py-4 font-medium" scope="col">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-aubergine/10">
              {projets.map((projet) => (
                <tr key={projet.id}>
                  <th
                    className="px-5 py-4 font-medium text-aubergine"
                    scope="row"
                  >
                    {projet.titre}
                  </th>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                        projet.statut === "PUBLISHED"
                          ? "bg-sauge text-aubergine"
                          : "bg-ocre/25 text-aubergine"
                      }`}
                    >
                      {projet.statut === "PUBLISHED" ? "Publié" : "Brouillon"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-aubergine">
                    {projet.categorie.nom}
                  </td>
                  <td className="px-5 py-4 text-aubergine">{projet.ordre}</td>
                  <td className="whitespace-nowrap px-5 py-4 text-aubergine">
                    {projet.dateRealisation.toLocaleDateString("fr-FR", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      timeZone: "UTC",
                    })}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap items-center gap-1">
                      <Link
                        className="min-h-10 rounded-full px-3 py-2 font-medium text-violet hover:bg-lilas/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                        href={`/admin/projets/${projet.id}/modifier`}
                      >
                        Modifier
                      </Link>
                      <form action={changerStatutProjet}>
                        <input name="id" type="hidden" value={projet.id} />
                        <button
                          className="min-h-10 rounded-full px-3 py-2 font-medium text-aubergine hover:bg-lilas/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                          name="statut"
                          type="submit"
                          value={
                            projet.statut === "PUBLISHED"
                              ? "DRAFT"
                              : "PUBLISHED"
                          }
                        >
                          {projet.statut === "PUBLISHED"
                            ? "Dépublier"
                            : "Publier"}
                        </button>
                      </form>
                      <ConfirmationSuppressionProjet
                        id={projet.id}
                        titre={projet.titre}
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
