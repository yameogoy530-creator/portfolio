"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Conteneur from "@/components/Conteneur";

const liens = [
  { label: "Accueil", href: "/" },
  { label: "Projets", href: "/projets" },
  { label: "À propos", href: "/a-propos" },
  { label: "Parcours", href: "/parcours" },
  { label: "Compétences", href: "/competences" },
  { label: "Articles", href: "/articles" },
  { label: "Contact", href: "/contact" },
];

export default function EnTete() {
  const pathname = usePathname();
  const [menuOuvert, setMenuOuvert] = useState(false);

  return (
    <header className="border-b border-encre/15 bg-fond">
      <Conteneur>
        <div className="flex h-20 items-center justify-between">
          <Link
            href="/"
            className="font-serif text-2xl font-semibold text-encre"
            aria-label="Accueil — Yannick"
            onClick={() => setMenuOuvert(false)}
          >
            Yannick<span className="text-violet">.</span>
          </Link>

          <button
            type="button"
            className="border border-encre/25 px-4 py-2 text-sm md:hidden"
            aria-expanded={menuOuvert}
            aria-controls="navigation-principale"
            onClick={() => setMenuOuvert((ouvert) => !ouvert)}
          >
            Menu
          </button>

          <nav
            id="navigation-principale"
            aria-label="Navigation principale"
            className={`${menuOuvert ? "flex" : "hidden"} absolute left-0 right-0 top-20 flex-col gap-5 border-b border-encre/15 bg-fond px-5 py-6 md:static md:flex md:flex-row md:items-center md:gap-6 md:border-0 md:p-0`}
          >
            {liens.map((lien) => {
              const actif = pathname === lien.href;

              return (
                <Link
                  key={lien.href}
                  href={lien.href}
                  onClick={() => setMenuOuvert(false)}
                  className={`relative py-1 text-sm transition-colors hover:text-violet ${
                    actif
                      ? "font-medium text-violet after:absolute after:right-0 after:bottom-0 after:left-0 after:h-0.5 after:bg-violet"
                      : "text-encre"
                  }`}
                  aria-current={actif ? "page" : undefined}
                >
                  {lien.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </Conteneur>
    </header>
  );
}
