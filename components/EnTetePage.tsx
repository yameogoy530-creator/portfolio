import Conteneur from "@/components/Conteneur";

type EnTetePageProps = {
  label: string;
  titre: string;
  intro?: string;
};

export default function EnTetePage({
  label,
  titre,
  intro,
}: EnTetePageProps) {
  return (
    <header className="py-14 sm:py-20 lg:py-24">
      <Conteneur>
        <p className="mb-6 font-mono text-xs uppercase tracking-[0.18em] text-aubergine/75 sm:text-sm">
          {label}
        </p>
        <h1 className="font-serif text-5xl leading-[1.05] tracking-[-0.04em] text-encre sm:text-7xl lg:text-8xl">
          {titre}
          <span className="text-violet">.</span>
        </h1>
        {intro ? (
          <p className="mt-8 max-w-3xl text-base leading-8 text-aubergine sm:mt-10 sm:text-lg">
            {intro}
          </p>
        ) : null}
      </Conteneur>
    </header>
  );
}
