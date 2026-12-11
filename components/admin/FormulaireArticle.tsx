"use client";

import { useActionState, useState } from "react";
import GestionCouvertureArticle from "@/components/admin/GestionCouvertureArticle";
import {
  creerArticle,
  modifierArticle,
  type EtatFormulaireArticle,
} from "@/app/admin/articles/actions";
import type { ArticleStatus } from "@/generated/prisma/client";

type ArticleAdmin = {
  id: string;
  titre: string;
  slug: string;
  extrait: string;
  contenu: string;
  categorie: string | null;
  statut: ArticleStatus;
  datePublication: Date | null;
  imageCouverture: string | null;
  texteAltImage: string | null;
};

const classeChamp =
  "mt-2 w-full rounded-xl border border-aubergine/20 bg-white/70 px-4 py-3 text-encre focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet";

function genererSlug(titre: string) {
  return titre
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function ErreurChamp({ message }: { message?: string }) {
  return message ? (
    <p className="mt-2 text-sm text-red-800" role="alert">
      {message}
    </p>
  ) : null;
}

function dateFrancaise(date: Date): string {
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function FormulaireArticle({
  article,
}: {
  article?: ArticleAdmin;
}) {
  const action = article ? modifierArticle : creerArticle;
  const [etat, formAction, enCours] = useActionState<EtatFormulaireArticle, FormData>(
    action,
    {},
  );
  const [titre, setTitre] = useState(article?.titre ?? "");
  const [slug, setSlug] = useState(article?.slug ?? "");
  const [slugPersonnalise, setSlugPersonnalise] = useState(Boolean(article));
  const articleId = article?.id ?? etat.articleId;

  function erreurPour(champ: string) {
    return etat.erreursChamps?.[champ];
  }

  return (
    <div className="mt-8 space-y-8">
      <form action={formAction} className="space-y-6">
        {article ? <input name="id" type="hidden" value={article.id} /> : null}
        <div>
          <label className="font-medium text-aubergine" htmlFor="article-titre">
            Titre
          </label>
          <input
            autoComplete="off"
            className={classeChamp}
            id="article-titre"
            maxLength={150}
            minLength={3}
            name="titre"
            onChange={(event) => {
              const valeur = event.target.value;
              setTitre(valeur);
              if (!slugPersonnalise) setSlug(genererSlug(valeur));
            }}
            required
            value={titre}
          />
          <ErreurChamp message={erreurPour("titre")} />
        </div>

        <div>
          <label className="font-medium text-aubergine" htmlFor="article-slug">
            Slug
          </label>
          <input
            autoComplete="off"
            className={classeChamp}
            id="article-slug"
            maxLength={150}
            name="slug"
            onChange={(event) => {
              setSlug(event.target.value);
              setSlugPersonnalise(true);
            }}
            required
            value={slug}
          />
          <p className="mt-2 text-sm text-aubergine/70">
            Adresse de l&apos;article, modifiable.
          </p>
          <ErreurChamp message={erreurPour("slug")} />
        </div>

        <div>
          <label className="font-medium text-aubergine" htmlFor="article-extrait">
            Extrait
          </label>
          <textarea
            className={classeChamp}
            id="article-extrait"
            maxLength={300}
            minLength={10}
            name="extrait"
            defaultValue={article?.extrait ?? ""}
            required
            rows={3}
          />
          <p className="mt-2 text-sm text-aubergine/70">
            Entre 10 et 300 caractères.
          </p>
          <ErreurChamp message={erreurPour("extrait")} />
        </div>

        <div>
          <label
            className="font-medium text-aubergine"
            htmlFor="article-contenu"
          >
            Contenu
          </label>
          <textarea
            className={`${classeChamp} min-h-80`}
            id="article-contenu"
            maxLength={100000}
            name="contenu"
            defaultValue={article?.contenu ?? ""}
            required
            rows={16}
          />
          <p className="mt-2 text-sm leading-6 text-aubergine/70">
            Une ligne vide commence un nouveau paragraphe. Une ligne commençant
            par « ## » devient un sous-titre.
          </p>
          <ErreurChamp message={erreurPour("contenu")} />
        </div>

        <div>
          <label
            className="font-medium text-aubergine"
            htmlFor="article-categorie"
          >
            Catégorie (facultative)
          </label>
          <input
            className={classeChamp}
            id="article-categorie"
            maxLength={100}
            name="categorie"
            defaultValue={article?.categorie ?? ""}
          />
          <ErreurChamp message={erreurPour("categorie")} />
        </div>

        {article?.datePublication ? (
          <p className="text-sm text-aubergine/75">
            Première publication : {dateFrancaise(article.datePublication)}
          </p>
        ) : null}
        {etat.erreur || etat.succes ? (
          <p
            aria-live="polite"
            className={`text-sm ${etat.erreur ? "text-red-800" : "text-green-900"}`}
            role={etat.erreur ? "alert" : "status"}
          >
            {etat.erreur ?? etat.succes}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-3 border-t border-aubergine/10 pt-5">
          <button
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-aubergine/25 px-5 text-sm font-medium text-aubergine hover:bg-lilas/50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet disabled:opacity-60"
            disabled={enCours}
            name="statut"
            type="submit"
            value="DRAFT"
          >
            {enCours ? "Enregistrement…" : "Enregistrer en brouillon"}
          </button>
          <button
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-violet px-5 text-sm font-medium text-white hover:bg-aubergine focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet disabled:opacity-60"
            disabled={enCours}
            name="statut"
            type="submit"
            value="PUBLISHED"
          >
            {enCours ? "Enregistrement…" : "Publier"}
          </button>
        </div>
      </form>

      {articleId ? (
        <GestionCouvertureArticle
          articleId={articleId}
          imageCouverture={article?.imageCouverture ?? null}
          texteAltImage={article?.texteAltImage ?? null}
        />
      ) : (
        <p className="rounded-xl border border-aubergine/10 bg-white/50 p-4 text-sm text-aubergine/75">
          Enregistrez d&apos;abord l&apos;article pour pouvoir ajouter sa couverture.
        </p>
      )}
    </div>
  );
}
