import type { Metadata } from "next";
import { io } from "next/cache";
import Conteneur from "@/components/Conteneur";
import FormulaireProfil from "@/components/admin/FormulaireProfil";
import { prisma } from "@/lib/prisma";
import { profileId } from "@/lib/profile-constants";

export const metadata: Metadata = {
  title: "Profil",
};

export const instant = false;

export default async function ProfilAdministrationPage() {
  await io();
  const profil = await prisma.profile.findUnique({
    where: { id: profileId },
  });

  return (
    <Conteneur className="py-12 sm:py-16">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-aubergine/70">
          Administration / Contenu
        </p>
        <h1 className="mt-4 font-serif text-4xl tracking-[-0.03em] text-aubergine sm:text-5xl">
          Profil<span className="text-violet">.</span>
        </h1>
      </header>
      <FormulaireProfil profil={profil} />
    </Conteneur>
  );
}
