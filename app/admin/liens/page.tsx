import type { Metadata } from "next";
import { io } from "next/cache";
import Conteneur from "@/components/Conteneur";
import GestionLiens from "@/components/admin/GestionLiens";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Liens",
};

export const instant = false;

const messagesResultat: Record<string, string> = {
  suppression: "Le lien a été supprimé.",
  affichage: "Le lien est maintenant visible.",
  masquage: "Le lien est maintenant masqué.",
  ordre: "L'ordre des liens a été modifié.",
  erreur: "L'opération a échoué. Vérifiez le lien et réessayez.",
};

export default async function LiensAdministrationPage({
  searchParams,
}: {
  searchParams: Promise<{ resultat?: string }>;
}) {
  await io();
  const [{ resultat }, liens] = await Promise.all([
    searchParams,
    prisma.socialLink.findMany({
      orderBy: [{ ordre: "asc" }, { createdAt: "asc" }, { id: "asc" }],
    }),
  ]);
  const erreur = resultat === "erreur";

  return (
    <Conteneur className="py-12 sm:py-16">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-aubergine/70">
          Administration / Contenu
        </p>
        <h1 className="mt-4 font-serif text-4xl tracking-[-0.03em] text-aubergine sm:text-5xl">
          Liens<span className="text-violet">.</span>
        </h1>
      </header>
      {resultat && messagesResultat[resultat] ? (
        <p
          aria-live="polite"
          className={`mt-6 rounded-xl border px-4 py-3 text-sm ${
            erreur
              ? "border-red-800/20 bg-red-50 text-red-900"
              : "border-green-800/20 bg-green-50 text-green-900"
          }`}
          role={erreur ? "alert" : "status"}
        >
          {messagesResultat[resultat]}
        </p>
      ) : null}
      <GestionLiens liens={liens} />
    </Conteneur>
  );
}
