import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import Conteneur from "@/components/Conteneur";
import { auth, signOut } from "@/auth";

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

  async function deconnecter() {
    "use server";

    await signOut({
      redirectTo: "/admin/connexion",
    });
  }

  return (
    <Conteneur className="py-16 sm:py-24">
      <section
        aria-labelledby="administration-titre"
        className="mx-auto max-w-3xl"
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
        <form action={deconnecter} className="mt-10">
          <button
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-aubergine/30 px-6 py-3 text-sm font-medium text-aubergine transition-colors hover:border-violet hover:bg-violet hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet"
            type="submit"
          >
            Se déconnecter
          </button>
        </form>
      </section>
    </Conteneur>
  );
}
