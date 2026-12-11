import type { Metadata } from "next";
import Link from "next/link";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import Conteneur from "@/components/Conteneur";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Messages",
};

export const instant = false;

function dateFrancaise(date: Date): string {
  return date.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function MessagesAdministrationPage({
  searchParams,
}: {
  searchParams: Promise<{ filtre?: string; resultat?: string }>;
}) {
  await io();
  const session = await auth();
  if (!session?.user) redirect("/admin/connexion");

  const { filtre, resultat } = await searchParams;
  const filtreActif = filtre === "non-lus" ? "non-lus" : "tous";
  const messages = await prisma.message.findMany({
    where: { lu: filtreActif === "non-lus" ? false : undefined },
    orderBy: { date: "desc" },
    select: {
      id: true,
      nom: true,
      email: true,
      message: true,
      lu: true,
      date: true,
    },
  });

  return (
    <Conteneur className="py-12 sm:py-16">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-aubergine/70">
          Administration / Réception
        </p>
        <h1 className="mt-4 font-serif text-4xl tracking-[-0.03em] text-aubergine sm:text-5xl">
          Messages<span className="text-violet">.</span>
        </h1>
      </header>

      {resultat === "suppression" ? (
        <p
          aria-live="polite"
          className="mt-6 rounded-xl border border-green-800/20 bg-green-50 px-4 py-3 text-sm text-green-900"
          role="status"
        >
          Le message a été supprimé.
        </p>
      ) : null}
      {resultat === "erreur" ? (
        <p
          aria-live="polite"
          className="mt-6 rounded-xl border border-red-800/20 bg-red-50 px-4 py-3 text-sm text-red-900"
          role="alert"
        >
          L&apos;opération a échoué. Veuillez réessayer.
        </p>
      ) : null}

      <nav aria-label="Filtrer les messages" className="mt-8 flex gap-3">
        <Link
          aria-current={filtreActif === "tous" ? "page" : undefined}
          className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet ${
            filtreActif === "tous"
              ? "bg-violet text-white"
              : "border border-aubergine/20 text-aubergine hover:bg-lilas/50"
          }`}
          href="/admin/messages"
        >
          Tous
        </Link>
        <Link
          aria-current={filtreActif === "non-lus" ? "page" : undefined}
          className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet ${
            filtreActif === "non-lus"
              ? "bg-violet text-white"
              : "border border-aubergine/20 text-aubergine hover:bg-lilas/50"
          }`}
          href="/admin/messages?filtre=non-lus"
        >
          Non lus
        </Link>
      </nav>

      {messages.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-aubergine/10 bg-white/60 p-8 text-aubergine">
          Aucun message pour l&apos;instant.
        </p>
      ) : (
        <ul className="mt-8 space-y-4">
          {messages.map((message) => (
            <li
              className="rounded-2xl border border-aubergine/10 bg-white/65 p-5 sm:p-6"
              key={message.id}
            >
              <Link
                className="block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet"
                href={`/admin/messages/${message.id}`}
              >
                <span className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-medium text-aubergine">
                    {message.nom}
                  </span>
                  {!message.lu ? (
                    <span className="inline-flex items-center gap-2 rounded-full bg-ocre/25 px-3 py-1 text-xs font-medium text-aubergine">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full bg-ocre"
                      />
                      Non lu
                    </span>
                  ) : null}
                </span>
                <span className="mt-1 block text-sm text-aubergine/75">
                  {message.email}
                </span>
                <span className="mt-3 block whitespace-pre-wrap break-words text-sm text-encre">
                  {message.message.length > 180
                    ? `${message.message.slice(0, 180)}…`
                    : message.message}
                </span>
                <time
                  className="mt-3 block text-xs text-aubergine/65"
                  dateTime={message.date.toISOString()}
                >
                  {dateFrancaise(message.date)}
                </time>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Conteneur>
  );
}
