import Link from "next/link";
import { cacheLife } from "next/cache";
import Conteneur from "@/components/Conteneur";

const liens = [
  { label: "Accueil", href: "/" },
  { label: "Projets", href: "/projets" },
  { label: "À propos", href: "/a-propos" },
  { label: "Parcours", href: "/parcours" },
  { label: "Compétences", href: "/competences" },
  { label: "Contact", href: "/contact" },
];

async function getCurrentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export default async function PiedDePage() {
  const annee = await getCurrentYear();

  return (
    <footer className="border-t border-encre/15 bg-fond">
      <Conteneur>
        <div className="flex flex-col gap-6 py-8 sm:flex-row sm:items-end sm:justify-between">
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
      </Conteneur>
    </footer>
  );
}
