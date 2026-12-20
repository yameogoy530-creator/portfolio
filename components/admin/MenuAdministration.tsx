import Link from "next/link";
import { auth, signOut } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export default async function MenuAdministration() {
  const nombreMessagesNonLus = await prisma.message.count({
    where: { lu: false },
  });

  async function deconnecter() {
    "use server";
    const session = await auth();
    if (!session?.user) {
      redirect("/admin/connexion");
    }
    await signOut({ redirectTo: "/admin/connexion" });
  }

  return (
    <aside
      aria-label="Menu de l'administration"
      className="w-full border-b border-aubergine/10 bg-white/55 p-5 md:min-h-screen md:w-64 md:border-b-0 md:border-r md:p-6"
    >
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-aubergine/65">
        Administration
      </p>
      <nav aria-label="Navigation principale" className="mt-5">
        <ul className="flex flex-wrap gap-2 md:flex-col">
          <li>
            <Link
              className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-aubergine hover:bg-lilas/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet md:w-full"
              href="/admin"
            >
              Tableau de bord
            </Link>
          </li>
          <li>
            <Link
              className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-aubergine hover:bg-lilas/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet md:w-full"
              href="/admin/projets"
            >
              Projets
            </Link>
          </li>
          <li>
            <Link
              className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-aubergine hover:bg-lilas/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet md:w-full"
              href="/admin/competences"
            >
              Compétences
            </Link>
          </li>
          <li>
            <Link
              className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-aubergine hover:bg-lilas/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet md:w-full"
              href="/admin/parcours"
            >
              Parcours
            </Link>
          </li>
          <li>
            <Link
              className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-aubergine hover:bg-lilas/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet md:w-full"
              href="/admin/profil"
            >
              Profil
            </Link>
          </li>
          <li>
            <Link
              className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-aubergine hover:bg-lilas/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet md:w-full"
              href="/admin/liens"
            >
              Liens
            </Link>
          </li>
          <li>
            <Link
              className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-aubergine hover:bg-lilas/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet md:w-full"
              href="/admin/parametres"
            >
              Paramètres
            </Link>
          </li>
          <li>
            <Link
              aria-label={
                nombreMessagesNonLus > 0
                  ? `Messages, ${nombreMessagesNonLus} non lus`
                  : "Messages"
              }
              className="inline-flex min-h-11 items-center justify-between gap-3 rounded-xl px-3 text-sm font-medium text-aubergine hover:bg-lilas/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet md:w-full"
              href="/admin/messages"
            >
              <span>Messages</span>
              {nombreMessagesNonLus > 0 ? (
                <span
                  aria-hidden="true"
                  className="inline-flex min-h-6 min-w-6 items-center justify-center rounded-full bg-ocre/30 px-2 text-xs"
                >
                  {nombreMessagesNonLus}
                </span>
              ) : null}
            </Link>
          </li>
          <li>
            <Link
              className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-aubergine hover:bg-lilas/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet md:w-full"
              href="/admin/articles"
            >
              Articles
            </Link>
          </li>
        </ul>
      </nav>
      <form action={deconnecter} className="mt-5 md:mt-10">
        <button
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-aubergine/25 px-4 text-sm font-medium text-aubergine transition-colors hover:border-violet hover:bg-violet hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet"
          type="submit"
        >
          Se déconnecter
        </button>
      </form>
    </aside>
  );
}
