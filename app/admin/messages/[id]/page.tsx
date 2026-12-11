import type { Metadata } from "next";
import Link from "next/link";
import { io } from "next/cache";
import { notFound, redirect } from "next/navigation";
import Conteneur from "@/components/Conteneur";
import ConfirmationSuppressionMessage from "@/components/admin/ConfirmationSuppressionMessage";
import { modifierEtatMessage } from "@/app/admin/messages/actions";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Détail du message",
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

export default async function DetailMessageAdministrationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await io();
  const session = await auth();
  if (!session?.user) redirect("/admin/connexion");

  const { id } = await params;
  const message = await prisma.message.findUnique({
    where: { id },
    select: {
      id: true,
      nom: true,
      email: true,
      message: true,
      lu: true,
      date: true,
    },
  });
  if (!message) notFound();

  if (!message.lu) {
    await prisma.message.update({
      where: { id: message.id },
      data: { lu: true },
    });
  }

  return (
    <Conteneur className="py-12 sm:py-16">
      <Link
        className="inline-flex min-h-11 items-center rounded-sm font-medium text-aubergine underline underline-offset-4 hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet"
        href="/admin/messages"
      >
        Retour aux messages
      </Link>
      <article className="mt-8 rounded-3xl border border-aubergine/10 bg-white/65 p-6 sm:p-10">
        <header className="border-b border-aubergine/10 pb-6">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-aubergine/65">
            Message reçu
          </p>
          <h1 className="mt-3 break-words font-serif text-3xl text-aubergine sm:text-4xl">
            {message.nom}
          </h1>
          <a
            className="mt-3 inline-flex min-h-10 items-center text-violet underline underline-offset-4 hover:text-aubergine focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
            href={`mailto:${encodeURIComponent(message.email)}`}
          >
            {message.email}
          </a>
          <time
            className="mt-3 block text-sm text-aubergine/70"
            dateTime={message.date.toISOString()}
          >
            {dateFrancaise(message.date)}
          </time>
        </header>

        <p className="mt-8 whitespace-pre-wrap break-words text-base leading-8 text-encre">
          {message.message}
        </p>

        <div className="mt-8 flex flex-wrap gap-3 border-t border-aubergine/10 pt-6">
          <form action={modifierEtatMessage}>
            <input name="id" type="hidden" value={message.id} />
            <input name="lu" type="hidden" value="false" />
            <button
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-aubergine/20 px-5 text-sm font-medium text-aubergine hover:border-violet hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet"
              type="submit"
            >
              Marquer comme non lu
            </button>
          </form>
          <ConfirmationSuppressionMessage id={message.id} />
        </div>
      </article>
    </Conteneur>
  );
}
