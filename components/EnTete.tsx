"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import Conteneur from "@/components/Conteneur";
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

export default function EnTete() {
  const pathname = usePathname();
  const [menuOuvert, setMenuOuvert] = useState(false);
  const prefereMouvementReduit = useReducedMotion();

  function rendreLiens() {
    return liens.map((lien) => {
      const actif = pathname === lien.href;

      return (
        <li key={lien.href}>
          <Link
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
        </li>
      );
    });
  }

  return (
    <header className="border-b border-encre/15 bg-fond">
      <Conteneur>
        <div className="flex h-20 items-center justify-between">
          <Link
            href="/"
            className="whitespace-nowrap font-serif text-2xl font-semibold text-encre"
            aria-label="Yannick.dev, retour à l'accueil"
            onClick={() => setMenuOuvert(false)}
          >
            {nomMarque}
            <span className="text-violet">.{suffixeMarque}</span>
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

          <motion.nav
            id="navigation-principale"
            aria-label="Navigation principale"
            aria-hidden={!menuOuvert}
            className="absolute inset-x-0 top-20 z-50 overflow-hidden border-b border-encre/15 bg-fond md:hidden"
            inert={!menuOuvert}
            initial={false}
            animate={menuOuvert ? "ouvert" : "ferme"}
            variants={{
              ouvert: { height: "auto", opacity: 1 },
              ferme: { height: 0, opacity: 0 },
            }}
            transition={
              prefereMouvementReduit
                ? { duration: 0 }
                : { duration: 0.2, ease: "easeOut" }
            }
            style={{ pointerEvents: menuOuvert ? "auto" : "none" }}
          >
            <ul className="flex flex-col gap-5 px-5 py-6">{rendreLiens()}</ul>
          </motion.nav>
          <nav
            aria-label="Navigation principale"
            className="hidden md:flex md:items-center md:gap-6"
          >
            <ul className="flex items-center gap-6">{rendreLiens()}</ul>
          </nav>
        </div>
      </Conteneur>
    </header>
  );
}
