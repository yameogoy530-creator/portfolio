import Conteneur from "@/components/Conteneur";

export default function Loading() {
  return (
    <Conteneur className="py-20 sm:py-28">
      <section aria-busy="true" aria-live="polite">
        <h1 className="sr-only">Chargement de la page</h1>
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-aubergine/70">
          Chargement…
        </p>
        <div
          aria-hidden="true"
          className="mt-6 h-1 w-24 rounded-full bg-lilas"
        />
      </section>
    </Conteneur>
  );
}
