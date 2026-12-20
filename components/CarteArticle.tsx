import Image from "next/image";
import Link from "next/link";
import CarteAnimee from "@/components/animations/CarteAnimee";

type ArticleCarte = {
  slug: string;
  titre: string;
  extrait: string;
  categorie: string | null;
  datePublication: Date | null;
  imageCouverture: string | null;
  texteAltImage: string | null;
};

function dateFrancaise(date: Date): string {
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function estImageBlob(url: string | null): url is string {
  if (!url) return false;
  try {
    const adresse = new URL(url);
    return (
      adresse.protocol === "https:" &&
      adresse.hostname.endsWith(".public.blob.vercel-storage.com")
    );
  } catch {
    return false;
  }
}

export default function CarteArticle({ article }: { article: ArticleCarte }) {
  return (
    <CarteAnimee>
      <article className="h-full overflow-hidden rounded-3xl border border-aubergine/10 bg-white/55">
        {estImageBlob(article.imageCouverture) ? (
          <div className="relative aspect-[16/10] bg-lilas/40">
            <Image
              alt={article.texteAltImage?.trim() || article.titre}
              className="object-cover"
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              src={article.imageCouverture}
            />
          </div>
        ) : null}
        <div className="p-6 sm:p-8">
          {article.categorie ? (
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-aubergine/70">
              {article.categorie}
            </p>
          ) : null}
          <h2 className="mt-3 font-serif text-2xl leading-tight text-aubergine sm:text-3xl">
            {article.titre}
          </h2>
          {article.datePublication ? (
            <time
              className="mt-3 block text-sm text-aubergine/65"
              dateTime={article.datePublication.toISOString()}
            >
              {dateFrancaise(article.datePublication)}
            </time>
          ) : null}
          <p className="mt-4 leading-7 text-aubergine/85">{article.extrait}</p>
          <Link
            className="mt-6 inline-flex min-h-11 items-center rounded-sm font-medium text-aubergine underline decoration-aubergine/35 underline-offset-4 hover:text-violet hover:decoration-violet focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet"
            href={`/articles/${encodeURIComponent(article.slug)}`}
          >
            Lire « {article.titre} »
          </Link>
        </div>
      </article>
    </CarteAnimee>
  );
}
