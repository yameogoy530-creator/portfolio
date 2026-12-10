"use client";

import { useActionState, useState } from "react";
import GestionImagesProjet from "@/components/admin/GestionImagesProjet";
import {
  creerProjet,
  modifierProjet,
} from "@/app/admin/projets/actions";
import type {
  CategorieAdmin,
  EtatFormulaireProjet,
  ProjetFormulaireAdmin,
} from "@/lib/projets-admin-types";

const classeChamp =
  "mt-2 w-full rounded-xl border border-aubergine/20 bg-white/70 px-4 py-3 text-encre focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet";

function ErreurChamp({ message }: { message?: string }) {
  return message ? (
    <p className="mt-2 text-sm text-red-800" role="alert">
      {message}
    </p>
  ) : null;
}

export default function FormulaireProjet({
  categories,
  projet,
}: {
  categories: CategorieAdmin[];
  projet?: ProjetFormulaireAdmin;
}) {
  const action = projet ? modifierProjet : creerProjet;
  const etatInitial: EtatFormulaireProjet = {};
  const [etat, formAction, enCours] = useActionState(action, etatInitial);
  const [slug, setSlug] = useState(projet?.slug ?? "");
  const [slugPersonnalise, setSlugPersonnalise] = useState(Boolean(projet));
  const [valeurs, setValeurs] = useState({
    titre: projet?.titre ?? "",
    descriptionCourte: projet?.descriptionCourte ?? "",
    descriptionDetaillee: projet?.descriptionDetaillee ?? "",
    categorieId: projet?.categorieId ?? "",
    nouvelleCategorie: "",
    technologies: projet?.technologies.join(", ") ?? "",
    lienGithub: projet?.lienGithub ?? "",
    lienDemo: projet?.lienDemo ?? "",
    dateRealisation: projet?.dateRealisation ?? "",
    ordre: String(projet?.ordre ?? 0),
  });

  function genererSlug(titre: string) {
    return titre
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function erreurPour(champ: string) {
    return etat.erreursChamps?.[champ];
  }

  function mettreAJour(
    champ: keyof typeof valeurs,
    valeur: string,
  ) {
    setValeurs((valeursActuelles) => ({
      ...valeursActuelles,
      [champ]: valeur,
    }));
  }

  const projectId = projet?.id ?? etat.projetId;

  return (
    <div className="space-y-10">
      <form action={formAction} className="space-y-7">
      {projet ? <input name="id" type="hidden" value={projet.id} /> : null}

      <div>
        <label className="font-medium text-aubergine" htmlFor="titre">
          Titre
        </label>
        <input
          autoComplete="off"
          className={classeChamp}
          id="titre"
          maxLength={150}
          name="titre"
          onChange={(event) => {
            mettreAJour("titre", event.target.value);
            if (!slugPersonnalise) {
              setSlug(genererSlug(event.target.value));
            }
          }}
          required
          value={valeurs.titre}
        />
        <ErreurChamp message={erreurPour("titre")} />
      </div>

      <div>
        <label className="font-medium text-aubergine" htmlFor="slug">
          Slug
        </label>
        <input
          autoComplete="off"
          className={classeChamp}
          id="slug"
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
          Identifiant utilisé dans l’adresse du projet. Modifiable à tout moment.
        </p>
        <ErreurChamp message={erreurPour("slug")} />
      </div>

      <div>
        <label
          className="font-medium text-aubergine"
          htmlFor="descriptionCourte"
        >
          Description courte
        </label>
        <textarea
          className={classeChamp}
          id="descriptionCourte"
          maxLength={300}
          name="descriptionCourte"
          onChange={(event) =>
            mettreAJour("descriptionCourte", event.target.value)
          }
          required
          rows={3}
          value={valeurs.descriptionCourte}
        />
        <ErreurChamp message={erreurPour("descriptionCourte")} />
      </div>

      <div>
        <label
          className="font-medium text-aubergine"
          htmlFor="descriptionDetaillee"
        >
          Description détaillée
        </label>
        <textarea
          className={classeChamp}
          id="descriptionDetaillee"
          maxLength={20000}
          name="descriptionDetaillee"
          onChange={(event) =>
            mettreAJour("descriptionDetaillee", event.target.value)
          }
          required
          rows={8}
          value={valeurs.descriptionDetaillee}
        />
        <ErreurChamp message={erreurPour("descriptionDetaillee")} />
      </div>

      <fieldset className="space-y-4 rounded-2xl border border-aubergine/15 p-5">
        <legend className="px-2 font-medium text-aubergine">Catégorie</legend>
        <div>
          <label className="text-sm font-medium text-aubergine" htmlFor="categorieId">
            Choisir une catégorie existante
          </label>
          <select
            className={classeChamp}
            id="categorieId"
            name="categorieId"
            onChange={(event) =>
              mettreAJour("categorieId", event.target.value)
            }
            value={valeurs.categorieId}
          >
            <option value="">Choisir une catégorie</option>
            {categories.map((categorie) => (
              <option key={categorie.id} value={categorie.id}>
                {categorie.nom}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            className="text-sm font-medium text-aubergine"
            htmlFor="nouvelleCategorie"
          >
            Ou créer une catégorie
          </label>
          <input
            className={classeChamp}
            id="nouvelleCategorie"
            maxLength={100}
            name="nouvelleCategorie"
            onChange={(event) =>
              mettreAJour("nouvelleCategorie", event.target.value)
            }
            value={valeurs.nouvelleCategorie}
          />
        </div>
        <ErreurChamp message={erreurPour("categorie")} />
      </fieldset>

      <div>
        <label
          className="font-medium text-aubergine"
          htmlFor="technologies"
        >
          Technologies
        </label>
        <input
          className={classeChamp}
          id="technologies"
          name="technologies"
          onChange={(event) =>
            mettreAJour("technologies", event.target.value)
          }
          placeholder="Séparez les technologies par des virgules"
          value={valeurs.technologies}
        />
        <p className="mt-2 text-sm text-aubergine/70">
          Les technologies inconnues seront ajoutées à la liste.
        </p>
        <ErreurChamp message={erreurPour("technologies")} />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label className="font-medium text-aubergine" htmlFor="lienGithub">
            Lien GitHub (facultatif)
          </label>
          <input
            className={classeChamp}
            id="lienGithub"
            name="lienGithub"
            onChange={(event) => mettreAJour("lienGithub", event.target.value)}
            type="url"
            value={valeurs.lienGithub}
          />
          <ErreurChamp message={erreurPour("lienGithub")} />
        </div>
        <div>
          <label className="font-medium text-aubergine" htmlFor="lienDemo">
            Lien de démonstration (facultatif)
          </label>
          <input
            className={classeChamp}
            id="lienDemo"
            name="lienDemo"
            onChange={(event) => mettreAJour("lienDemo", event.target.value)}
            type="url"
            value={valeurs.lienDemo}
          />
          <ErreurChamp message={erreurPour("lienDemo")} />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label
            className="font-medium text-aubergine"
            htmlFor="dateRealisation"
          >
            Date de réalisation
          </label>
          <input
            className={classeChamp}
            id="dateRealisation"
            name="dateRealisation"
            onChange={(event) =>
              mettreAJour("dateRealisation", event.target.value)
            }
            required
            type="date"
            value={valeurs.dateRealisation}
          />
          <ErreurChamp message={erreurPour("dateRealisation")} />
        </div>
        <div>
          <label className="font-medium text-aubergine" htmlFor="ordre">
            Ordre d&apos;affichage
          </label>
          <input
            className={classeChamp}
            id="ordre"
            min={0}
            name="ordre"
            onChange={(event) => mettreAJour("ordre", event.target.value)}
            required
            type="number"
            value={valeurs.ordre}
          />
          <ErreurChamp message={erreurPour("ordre")} />
        </div>
      </div>

      <fieldset className="space-y-3">
        <legend className="font-medium text-aubergine">Statut du projet</legend>
        <ErreurChamp message={erreurPour("statut")} />
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-aubergine/25 px-6 py-3 text-sm font-medium text-aubergine transition-colors hover:border-violet hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet disabled:opacity-60"
            disabled={enCours}
            name="statut"
            type="submit"
            value="DRAFT"
          >
            Enregistrer en brouillon
          </button>
          <button
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-violet bg-violet px-6 py-3 text-sm font-medium text-white transition-colors hover:border-aubergine hover:bg-aubergine focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet disabled:opacity-60"
            disabled={enCours}
            name="statut"
            type="submit"
            value="PUBLISHED"
          >
            Publier
          </button>
        </div>
      </fieldset>

      {etat.erreur ? (
        <p
          aria-live="polite"
          className="rounded-xl border border-red-800/20 bg-red-50 px-4 py-3 text-sm text-red-900"
          role="alert"
        >
          {etat.erreur}
        </p>
      ) : null}
      {etat.succes ? (
        <p
          aria-live="polite"
          className="rounded-xl border border-green-800/20 bg-green-50 px-4 py-3 text-sm text-green-900"
          role="status"
        >
          {etat.succes}
        </p>
      ) : null}
      </form>
      {projectId ? (
        <GestionImagesProjet
          images={projet?.images ?? []}
          imagePrincipale={projet?.imagePrincipale ?? ""}
          key={`${projectId}:${(projet?.images ?? [])
            .map(({ id, url, ordre }) => `${id}:${url}:${ordre}`)
            .join("|")}`}
          projetId={projectId}
        />
      ) : (
        <p className="border-t border-aubergine/15 pt-6 text-sm leading-6 text-aubergine/75">
          Enregistrez d&apos;abord le projet pour pouvoir ajouter ses images.
        </p>
      )}
    </div>
  );
}
