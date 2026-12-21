import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import Conteneur from "@/components/Conteneur";
import EnTetePage from "@/components/EnTetePage";
import FormulaireContact from "@/components/FormulaireContact";
import LiensSociauxPublics from "@/components/LiensSociauxPublics";
import { prisma } from "@/lib/prisma";
import { profileId } from "@/lib/profile-constants";
import { lectureSecurisee } from "@/lib/securise";
import { absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Contact",
  alternates: { canonical: absoluteUrl("/contact") },
};

export default function ContactPage() {
  return (
    <Suspense fallback={<ChargementContact />}>
      <ContenuContact />
    </Suspense>
  );
}

function ChargementContact() {
  return (
    <>
      <EnTetePage label="06 / CONTACT" titre="Parlons-en" />
      <Conteneur>
        <p className="mb-20 text-aubergine sm:mb-28">Chargement…</p>
      </Conteneur>
    </>
  );
}

async function ContenuContact() {
  await io();
  const [liens, profil] = await Promise.all([
    lectureSecurisee(
      () =>
        prisma.socialLink.findMany({
          where: { visible: true },
          orderBy: [{ ordre: "asc" }, { libelle: "asc" }],
          select: { id: true, plateforme: true, libelle: true, url: true },
        }),
      [],
    ),
    lectureSecurisee(
      () =>
        prisma.profile.findUnique({
          where: { id: profileId },
          select: { emailPublic: true },
        }),
      null,
    ),
  ]);
  const liensAffiches = [
    ...liens,
    ...(profil?.emailPublic
      ? [
          {
            id: "email-public",
            plateforme: "E-mail",
            libelle: profil.emailPublic,
            url: `mailto:${profil.emailPublic}`,
          },
        ]
      : []),
  ];

  return (
    <>
      <EnTetePage label="06 / CONTACT" titre="Parlons-en" />
      <Conteneur>
        <div
          className={`mb-20 grid gap-12 sm:mb-28 ${
            liensAffiches.length > 0
              ? "lg:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)] lg:gap-16"
              : ""
          }`}
        >
          <section aria-label="Formulaire de contact">
            <FormulaireContact />
          </section>

          {liensAffiches.length > 0 ? (
            <aside
              aria-labelledby="liens-titre"
              className="border-t border-aubergine/15 pt-8 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0"
            >
              <h2
                id="liens-titre"
                className="font-serif text-2xl text-aubergine sm:text-3xl"
              >
                Liens
              </h2>
              <div className="mt-4">
                <LiensSociauxPublics liens={liensAffiches} />
              </div>
            </aside>
          ) : null}
        </div>
      </Conteneur>
    </>
  );
}
