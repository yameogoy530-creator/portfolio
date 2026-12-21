import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import Conteneur from "@/components/Conteneur";
import EnTetePage from "@/components/EnTetePage";
import { prisma } from "@/lib/prisma";
import { profileId } from "@/lib/profile-constants";
import { lectureSecurisee } from "@/lib/securise";
import { absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "À propos",
  alternates: { canonical: absoluteUrl("/a-propos") },
};

export default function AProposPage() {
  return (
    <Suspense fallback={<ChargementAPropos />}>
      <ContenuAPropos />
    </Suspense>
  );
}

function ChargementAPropos() {
  return (
    <>
      <EnTetePage label="03 / À PROPOS" titre="À propos" />
      <Conteneur>
        <p className="mb-20 text-aubergine sm:mb-28">Chargement…</p>
      </Conteneur>
    </>
  );
}

async function ContenuAPropos() {
  await io();
  const profil = await lectureSecurisee(
    () =>
      prisma.profile.findUnique({
        where: { id: profileId },
        select: { presentationCourte: true, texteAPropos: true },
      }),
    null,
  );
  const presentation =
    profil?.presentationCourte?.trim() || "Contenu à venir";
  const texteAPropos = profil?.texteAPropos?.trim() || "Contenu à venir";

  return (
    <>
      <EnTetePage
        label="03 / À PROPOS"
        titre="À propos"
        intro={presentation}
      />
      <Conteneur>
        <p className="mb-20 max-w-3xl whitespace-pre-wrap text-base leading-8 text-aubergine sm:mb-28 sm:text-lg">
          {texteAPropos}
        </p>
      </Conteneur>
    </>
  );
}
