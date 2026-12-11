import Link from "next/link";
import { cacheLife, io } from "next/cache";
import Conteneur from "@/components/Conteneur";
import LiensSociauxPublics from "@/components/LiensSociauxPublics";
import { prisma } from "@/lib/prisma";

const liens = [
  { label: "Accueil", href: "/" },
  { label: "Projets", href: "/projets" },
  { label: "À propos", href: "/a-propos" },
  { label: "Parcours", href: "/parcours" },
  { label: "Compétences", href: "/competences" },
  { label: "Articles", href: "/articles" },
  { label: "Contact", href: "/contact" },
];

async function getCurrentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export default async function PiedDePage() {
  const annee = await getCurrentYear();
  await io();
  const liensSociaux = await prisma.socialLink.findMany({
    where: { visible: true },
    orderBy: [{ ordre: "asc" }, { libelle: "asc" }],
    select: { id: true, plateforme: true, libelle: true, url: true },
  });

  return (
    <footer className="border-t border-encre/15 bg-fond">
      <Conteneur>
        <div className="flex flex-col gap-6 py-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-serif text-xl font-semibold">
              Yannick<span className="text-violet">.</span>
            </p>
            <p className="mt-2 font-mono text-xs uppercase tracking-[0.16em] text-encre/70">
              © {annee} — Portfolio personnel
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
