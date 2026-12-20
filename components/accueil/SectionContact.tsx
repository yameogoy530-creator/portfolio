import Link from "next/link";
import Conteneur from "@/components/Conteneur";
import Apparition from "@/components/animations/Apparition";

export default function SectionContact() {
  return (
    <Apparition>
      <section
        aria-labelledby="contact-titre"
        className="py-20 sm:py-28 lg:py-32"
      >
        <Conteneur>
          <p className="mb-6 font-mono text-xs uppercase tracking-[0.18em] text-aubergine sm:text-sm">
            06 / RESTONS EN CONTACT
          </p>
          <h2
            id="contact-titre"
            className="font-serif text-6xl leading-tight tracking-[-0.04em] sm:text-7xl lg:text-8xl"
          >
            <Link
              href="/contact"
              className="inline-flex items-baseline gap-3 rounded-sm text-encre hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet sm:gap-5"
            >
              Parlons-en
              <span aria-hidden="true" className="text-violet">
                ↗
              </span>
            </Link>
          </h2>
          <p className="mt-5 text-lg text-aubergine sm:text-xl">
            Un projet, une question, une idée ?
          </p>
        </Conteneur>
      </section>
    </Apparition>
  );
}
