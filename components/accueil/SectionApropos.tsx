import Conteneur from "@/components/Conteneur";
import Apparition from "@/components/animations/Apparition";

export default function SectionApropos() {
  return (
    <Apparition>
      <section
        aria-labelledby="apropos-titre"
        className="bg-aubergine py-20 text-fond sm:py-28 lg:py-32"
      >
        <Conteneur>
          <p className="mb-8 font-mono text-xs uppercase tracking-[0.18em] text-fond/75 sm:text-sm">
            03 / À PROPOS
          </p>
          <h2
            id="apropos-titre"
            className="font-serif text-5xl leading-[1.05] tracking-[-0.04em] sm:text-7xl lg:text-8xl"
          >
            <span className="block">Apprendre.</span>
            <span className="block">Construire.</span>
            <span className="block italic text-lilas">Recommencer.</span>
          </h2>
          <p className="mt-8 max-w-3xl text-base leading-8 text-fond sm:mt-10 sm:text-lg">
            Je suis Yannick, étudiant en informatique de gestion. J&apos;aime
            partir d&apos;un problème concret, comprendre comment il fonctionne et
            construire une solution claire.
          </p>
        </Conteneur>
      </section>
    </Apparition>
  );
}
