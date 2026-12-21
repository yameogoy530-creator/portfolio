import Link from "next/link";
import { io } from "next/cache";
import Conteneur from "@/components/Conteneur";
import LiensSociauxPublics from "@/components/LiensSociauxPublics";
import { prisma } from "@/lib/prisma";
import { lectureSecurisee } from "@/lib/securise";
import AnneeCourante from "@/components/AnneeCourante";
import { NOM_MARQUE } from "@/lib/marque";

const liens = [
  { label: "Accueil", href: "/" },
  { label: "Projets", href: "/projets" },
  { label: "À propos", href: "/a-propos" },
  { label: "Parcours", href: "/parcours" },
  { label: "Compétences", href: "/competences" },
  { label: "Articles", href: "/articles" },
  { label: "Contact", href: "/contact" },
];

const [nomMarque, suffixeMarque] = NOM_MARQUE.split(".");

export default async function PiedDePage() {
  await io();
  const liensSociaux = await lectureSecurisee(
    () =>
      prisma.socialLink.findMany({
        where: { visible: true },
        orderBy: [{ ordre: "asc" }, { libelle: "asc" }],
        select: { id: true, plateforme: true, libelle: true, url: true },
      }),
    [],
  );

  return (
    <footer className="border-t border-encre/15 bg-fond">
      <Conteneur>
        <div className="flex flex-col gap-6 py-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Link
                href="/"
                className="whitespace-nowrap font-serif text-xl font-semibold text-encre"
                aria-label="Yannick.dev, retour à l'accueil"
              >
                {nomMarque}
                <span className="text-violet">.{suffixeMarque}</span>
              </Link>
              <p className="mt-2 font-mono text-xs uppercase tracking-[0.16em] text-encre/70">
                © <AnneeCourante /> — Portfolio personnel
              </p>
            </div>

            <nav aria-label="Navigation secondaire" className="flex flex-wrap gap-x-5 gap-y-2">
              {liens.map((lien) => (
                <Link
                  key={lien.href}
                  href={lien.href}
                  className="text-sm text-encre transition-colors hover:text-violet"
                >
                  {lien.label}
                </Link>
              ))}
            </nav>
          </div>
          {liensSociaux.length > 0 ? (
            <nav aria-label="Réseaux et liens professionnels">
              <LiensSociauxPublics liens={liensSociaux} />
            </nav>
          ) : null}
        </div>
      </Conteneur>
    </footer>
  );
}
