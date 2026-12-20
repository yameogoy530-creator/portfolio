import Link from "next/link";
import Conteneur from "@/components/Conteneur";
import Apparition from "@/components/animations/Apparition";

export default function SectionApproche() {
  return (
    <Apparition>
      <section
        aria-labelledby="approche-titre"
        className="py-20 sm:py-28 lg:py-32"
      >
        <Conteneur>
          <p className="mb-6 font-mono text-xs uppercase tracking-[0.18em] text-aubergine sm:text-sm">
            01 / MON APPROCHE
          </p>
          <h2
            id="approche-titre"
            className="max-w-5xl font-serif text-4xl leading-[1.15] tracking-[-0.03em] text-encre sm:text-5xl lg:text-6xl"
          >
            Du premier croquis à une interface qui fonctionne vraiment.
            <span className="mt-2 block italic text-violet">
              J&apos;apprends en construisant, un projet à la fois.
            </span>
          </h2>
          <Link
            href="/parcours"
            className="mt-8 inline-flex rounded-sm font-medium text-aubergine underline decoration-aubergine/30 underline-offset-4 hover:text-violet hover:decoration-violet focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet"
          >
            Mon parcours
          </Link>
        </Conteneur>
      </section>
    </Apparition>
  );
}
