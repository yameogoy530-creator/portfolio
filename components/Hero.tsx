import Image from "next/image";
import Link from "next/link";
import { io } from "next/cache";
import Conteneur from "@/components/Conteneur";
import { prisma } from "@/lib/prisma";
import { profileId } from "@/lib/profile-constants";
import { lectureSecurisee } from "@/lib/securise";
import SphereLilas from "@/components/animations/SphereLilas";
import AnneeCourante from "@/components/AnneeCourante";

export default async function Hero() {
  await io();
  const profil = await lectureSecurisee(
    () =>
      prisma.profile.findUnique({
        where: { id: profileId },
        select: {
          nom: true,
          accroche: true,
          presentationCourte: true,
          photo: true,
          photoAlt: true,
        },
      }),
    null,
  );
  const nomAffiche = profil?.nom?.trim() || "Yannick";
  const accroche = profil?.accroche?.trim();
  const presentation =
    profil?.presentationCourte?.trim() ||
    "Je suis Yannick. Je transforme des problèmes concrets en expériences web simples, soignées et accessibles.";

  return (
    <section className="flex min-h-full items-center py-14 sm:py-20">
      <Conteneur className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.8fr] lg:gap-20">
        <div>
          <p className="mb-6 font-mono text-xs uppercase tracking-[0.18em] text-aubergine sm:text-sm">
            {nomAffiche}
          </p>
          <h1 className="font-serif text-5xl leading-[1.08] tracking-[-0.04em] text-encre sm:text-6xl lg:text-7xl">
            {accroche ? (
              <span className="block italic text-violet">{accroche}</span>
            ) : (
              <>
                Des idées claires,
                <span className="block italic text-violet">
                  des projets utiles.
                </span>
              </>
            )}
          </h1>
          <p className="mt-7 max-w-xl text-base leading-8 text-encre sm:text-lg">
            {presentation}
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="/projets"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-violet bg-violet px-6 py-3 text-sm font-medium text-white transition-colors hover:border-aubergine hover:bg-aubergine focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet"
            >
              Découvrir mes projets
            </Link>
            <Link
              href="/contact"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-aubergine/30 px-6 py-3 text-sm font-medium text-aubergine transition-colors hover:border-violet hover:bg-violet hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet"
            >
              Me contacter
            </Link>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[420px] pt-5 pr-5">
          <SphereLilas />
          <figure className="relative z-10">
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl shadow-lg shadow-aubergine/10">
              <Image
                src={profil?.photo || "/images/yannick.jpg"}
                alt={
                  profil?.photo
                    ? profil.photoAlt?.trim() || `Portrait de ${nomAffiche}`
                    : "Portrait de Yannick"
                }
                fill
                preload
                sizes="(max-width: 1024px) 80vw, 40vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-4 text-center font-mono text-xs uppercase tracking-[0.18em] text-aubergine/70">
              YANNICK · <AnneeCourante />
            </figcaption>
          </figure>
          <span
            aria-hidden="true"
            className="absolute bottom-16 left-0 z-20 font-serif text-5xl leading-none text-violet"
          >
            *
          </span>
        </div>
      </Conteneur>
    </section>
  );
}
