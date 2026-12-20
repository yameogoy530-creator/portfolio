import Image from "next/image";
import Link from "next/link";
import CarteAnimee from "@/components/animations/CarteAnimee";

const fondsPastel = [
  "bg-lilas",
  "bg-sauge",
  "bg-ocre/30",
] as const;

type CarteProjetProps = {
  categorie: string;
  descriptionCourte: string;
  imagePrincipaleAlt: string | null;
  imagePrincipale: string | null;
  slug: string;
  technologies: string[];
  teinte: number;
  titre: string;
};

function imageAffichable(source: string | null): source is string {
  if (!source) {
    return false;
  }

  if (source.startsWith("/") && !source.startsWith("//")) {
    return true;
  }

  try {
    const url = new URL(source);
    return (
      url.protocol === "https:" &&
      url.hostname.endsWith(".public.blob.vercel-storage.com")
    );
  } catch {
    return false;
  }
}

export default function CarteProjet({
  categorie,
  descriptionCourte,
  imagePrincipaleAlt,
  imagePrincipale,
  slug,
  technologies,
  teinte,
  titre,
}: CarteProjetProps) {
  const afficherImage = imageAffichable(imagePrincipale);

  return (
    <CarteAnimee>
      <article
        className={`h-full overflow-hidden rounded-3xl border border-aubergine/10 ${fondsPastel[teinte % fondsPastel.length]}`}
      >
        {afficherImage ? (
          <div className="relative aspect-[16/10] overflow-hidden bg-white/30">
            <Image
              alt={imagePrincipaleAlt?.trim() || titre}
              className="object-cover"
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              src={imagePrincipale}
            />
          </div>
        ) : null}
        <div className="p-6 sm:p-8">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-aubergine/75">
            {categorie}
          </p>
          <h2 className="mt-4 font-serif text-2xl leading-tight tracking-[-0.02em] text-aubergine sm:text-3xl">
            {titre}
          </h2>
          <p className="mt-4 leading-7 text-aubergine/85">{descriptionCourte}</p>
          {technologies.length > 0 ? (
            <ul
              aria-label={`Technologies utilisées pour ${titre}`}
              className="mt-5 flex flex-wrap gap-x-6 gap-y-2 pl-5 text-sm text-aubergine marker:text-violet"
            >
              {technologies.map((technologie) => (
                <li className="list-disc" key={technologie}>
                  {technologie}
                </li>
              ))}
            </ul>
          ) : null}
          <Link
            className="mt-7 inline-flex min-h-11 items-center rounded-sm font-medium text-aubergine underline decoration-aubergine/35 underline-offset-4 transition-colors hover:text-violet hover:decoration-violet focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet"
            href={`/projets/${encodeURIComponent(slug)}`}
          >
            Voir le projet « {titre} »
          </Link>
        </div>
      </article>
    </CarteAnimee>
  );
}
