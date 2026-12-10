"use client";

import { useActionState, useState } from "react";
import {
  creerCompetence,
  modifierCompetence,
  reordonnerCompetence,
  supprimerCompetence,
} from "@/app/admin/competences/actions";

type StatutCompetence =
  | "MAITRISE"
  | "EN_PRATIQUE"
  | "EN_APPRENTISSAGE";

type CategorieAdmin = {
  id: string;
  nom: string;
};

type CompetenceAdmin = {
  id: string;
  nom: string;
  statut: StatutCompetence;
  ordre: number;
  categorie: CategorieAdmin;
};

const classeChamp =
  "mt-2 min-h-12 w-full rounded-xl border border-aubergine/20 bg-white/70 px-4 py-3 text-encre focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet";

const choixStatuts: { valeur: StatutCompetence; libelle: string }[] = [
  { valeur: "MAITRISE", libelle: "Maîtrisé" },
  { valeur: "EN_PRATIQUE", libelle: "En pratique" },
  { valeur: "EN_APPRENTISSAGE", libelle: "En apprentissage" },
];

function ErreurChamp({ message }: { message?: string }) {
  return message ? (
    <p className="mt-2 text-sm text-red-800" role="alert">
      {message}
    </p>
  ) : null;
}

function MessageAction({
  erreur,
  succes,
}: {
  erreur?: string;
  succes?: string;
}) {
  if (!erreur && !succes) return null;

  return (
    <p
      aria-live="polite"
      className={`mt-3 text-sm ${erreur ? "text-red-800" : "text-green-900"}`}
      role={erreur ? "alert" : "status"}
    >
      {erreur ?? succes}
    </p>
  );
}

function ChoixStatut({
  erreur,
  id,
  valeur,
}: {
  erreur?: string;
  id: string;
  valeur: StatutCompetence;
}) {
  return (
    <div>
      <label className="font-medium text-aubergine" htmlFor={id}>
        Statut
      </label>
      <select
        className={classeChamp}
        defaultValue={valeur}
        id={id}
        name="statut"
        required
      >
        {choixStatuts.map((statut) => (
          <option key={statut.valeur} value={statut.valeur}>
            {statut.libelle}
          </option>
        ))}
      </select>
      <ErreurChamp message={erreur} />
    </div>
  );
}

function ChampsCategorie({
  categories,
  categorie,
  prefixe,
}: {
  categories: CategorieAdmin[];
  categorie?: CategorieAdmin;
  prefixe: string;
}) {
  return (
    <fieldset className="space-y-4 rounded-2xl border border-aubergine/15 p-4">
      <legend className="px-2 font-medium text-aubergine">Catégorie</legend>
      <div>
        <label
          className="text-sm font-medium text-aubergine"
          htmlFor={`${prefixe}-categorie`}
        >
          Choisir une catégorie existante
        </label>
        <select
          className={classeChamp}
          defaultValue={categorie?.id ?? ""}
          id={`${prefixe}-categorie`}
          name="categorieId"
        >
          <option value="">Choisir une catégorie</option>
          {categories.map((option) => (
            <option key={option.id} value={option.id}>
              {option.nom}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label
          className="text-sm font-medium text-aubergine"
          htmlFor={`${prefixe}-nouvelle-categorie`}
        >
          Ou saisir une nouvelle catégorie
        </label>
        <input
          className={classeChamp}
          id={`${prefixe}-nouvelle-categorie`}
          maxLength={100}
          name="nouvelleCategorie"
        />
      </div>
    </fieldset>
  );
}

function FormulaireNouvelleCompetence({
  categories,
}: {
  categories: CategorieAdmin[];
}) {
  const [etat, action, enCours] = useActionState(creerCompetence, {});

  return (
    <form
      action={action}
      className="grid gap-5 rounded-2xl border border-aubergine/10 bg-white/60 p-5 sm:p-7 lg:grid-cols-2"
    >
      <div>
        <label className="font-medium text-aubergine" htmlFor="nouvelle-nom">
          Nom
        </label>
        <input
          autoComplete="off"
          className={classeChamp}
          id="nouvelle-nom"
          maxLength={100}
          name="nom"
          required
        />
        <ErreurChamp message={etat.erreursChamps?.nom} />
      </div>
      <ChoixStatut
        erreur={etat.erreursChamps?.statut}
        id="nouvelle-statut"
        valeur="EN_APPRENTISSAGE"
      />
      <div className="lg:col-span-2">
        <ChampsCategorie categories={categories} prefixe="nouvelle" />
        <ErreurChamp message={etat.erreursChamps?.categorie} />
      </div>
      <div className="lg:col-span-2">
        <button
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-violet px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-aubergine focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet disabled:opacity-60"
          disabled={enCours}
          type="submit"
        >
          {enCours ? "Ajout en cours…" : "Ajouter la compétence"}
        </button>
        <MessageAction erreur={etat.erreur} succes={etat.succes} />
      </div>
    </form>
  );
}

function BoutonsReordonner({
  competence,
  estPremier,
  estDernier,
}: {
  competence: CompetenceAdmin;
  estPremier: boolean;
  estDernier: boolean;
}) {
  const [etat, action, enCours] = useActionState(reordonnerCompetence, {});

  return (
    <div>
      <form action={action} className="flex flex-wrap gap-2">
        <input name="id" type="hidden" value={competence.id} />
        <button
          className="min-h-10 rounded-full border border-aubergine/20 px-3 text-sm font-medium text-aubergine hover:border-violet hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet disabled:cursor-not-allowed disabled:opacity-50"
          disabled={enCours || estPremier}
          name="direction"
          type="submit"
          value="monter"
        >
          Monter
        </button>
        <button
          className="min-h-10 rounded-full border border-aubergine/20 px-3 text-sm font-medium text-aubergine hover:border-violet hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet disabled:cursor-not-allowed disabled:opacity-50"
          disabled={enCours || estDernier}
          name="direction"
          type="submit"
          value="descendre"
        >
          Descendre
        </button>
      </form>
      <MessageAction erreur={etat.erreur} succes={etat.succes} />
    </div>
  );
}

function ConfirmationSuppressionCompetence({
  competence,
}: {
  competence: CompetenceAdmin;
}) {
  const [confirmer, setConfirmer] = useState(false);
  const [etat, action, enCours] = useActionState(supprimerCompetence, {});

  return (
    <div>
      {!confirmer ? (
        <button
          className="min-h-10 rounded-full px-3 text-sm font-medium text-red-800 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800"
          onClick={() => setConfirmer(true)}
          type="button"
        >
          Supprimer
        </button>
      ) : (
        <div className="space-y-2 rounded-xl border border-red-800/20 bg-red-50 p-3">
          <p className="text-sm text-red-950">
            Supprimer « {competence.nom} » ? Cette action est définitive.
          </p>
          <form action={action} className="flex flex-wrap gap-2">
            <input name="id" type="hidden" value={competence.id} />
            <button
              className="min-h-10 rounded-full bg-red-800 px-3 text-sm font-medium text-white hover:bg-red-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800 disabled:opacity-60"
              disabled={enCours}
              type="submit"
            >
              Confirmer la suppression
            </button>
            <button
              className="min-h-10 rounded-full px-3 text-sm font-medium text-aubergine hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
              onClick={() => setConfirmer(false)}
              type="button"
            >
              Annuler
            </button>
          </form>
        </div>
      )}
      <MessageAction erreur={etat.erreur} succes={etat.succes} />
    </div>
  );
}

function LigneCompetence({
  categories,
  competence,
  estPremier,
  estDernier,
}: {
  categories: CategorieAdmin[];
  competence: CompetenceAdmin;
  estPremier: boolean;
  estDernier: boolean;
}) {
  const [etat, action, enCours] = useActionState(modifierCompetence, {});
  const prefixe = `competence-${competence.id}`;

  return (
    <li className="rounded-2xl border border-aubergine/10 bg-white/55 p-4 sm:p-5">
      <form action={action} className="grid gap-4 sm:grid-cols-2">
        <input name="id" type="hidden" value={competence.id} />
        <div>
          <label
            className="font-medium text-aubergine"
            htmlFor={`${prefixe}-nom`}
          >
            Nom
          </label>
          <input
            className={classeChamp}
            defaultValue={competence.nom}
            id={`${prefixe}-nom`}
            maxLength={100}
            name="nom"
            required
          />
          <ErreurChamp message={etat.erreursChamps?.nom} />
        </div>
        <ChoixStatut
          erreur={etat.erreursChamps?.statut}
          id={`${prefixe}-statut`}
          valeur={competence.statut}
        />
        <div className="sm:col-span-2">
          <ChampsCategorie
            categories={categories}
            categorie={competence.categorie}
            prefixe={prefixe}
          />
          <ErreurChamp message={etat.erreursChamps?.categorie} />
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
          <button
            className="min-h-11 rounded-full bg-violet px-5 text-sm font-medium text-white hover:bg-aubergine focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet disabled:opacity-60"
            disabled={enCours}
            type="submit"
          >
            {enCours ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>
      </form>
      <MessageAction erreur={etat.erreur} succes={etat.succes} />
      <div className="mt-4 flex flex-wrap items-start gap-3">
        <BoutonsReordonner
          competence={competence}
          estDernier={estDernier}
          estPremier={estPremier}
        />
        <ConfirmationSuppressionCompetence competence={competence} />
      </div>
    </li>
  );
}

export default function GestionCompetences({
  categories,
  competences,
}: {
  categories: CategorieAdmin[];
  competences: CompetenceAdmin[];
}) {
  const groupes = new Map<string, CompetenceAdmin[]>();
  for (const competence of competences) {
    const groupe = groupes.get(competence.categorie.id) ?? [];
    groupe.push(competence);
    groupes.set(competence.categorie.id, groupe);
  }

  return (
    <div className="mt-10 space-y-12">
      <section aria-labelledby="ajouter-competence">
        <h2
          className="mb-5 font-serif text-2xl text-aubergine sm:text-3xl"
          id="ajouter-competence"
        >
          Ajouter une compétence
        </h2>
        <FormulaireNouvelleCompetence categories={categories} />
      </section>

      <section aria-labelledby="liste-competences">
        <h2
          className="mb-5 font-serif text-2xl text-aubergine sm:text-3xl"
          id="liste-competences"
        >
          Compétences enregistrées
        </h2>
        {competences.length === 0 ? (
          <p className="rounded-2xl border border-aubergine/10 bg-white/60 p-8 text-aubergine">
            Aucune compétence pour l&apos;instant
          </p>
        ) : (
          <div className="space-y-8">
            {Array.from(groupes.entries()).map(([categorieId, elements]) => (
              <section
                aria-labelledby={`categorie-${categorieId}`}
                className="space-y-4"
                key={categorieId}
              >
                <h3
                  className="font-serif text-xl text-aubergine sm:text-2xl"
                  id={`categorie-${categorieId}`}
                >
                  {elements[0].categorie.nom}
                </h3>
                <ul className="space-y-4">
                  {elements.map((competence, index) => (
                    <LigneCompetence
                      categories={categories}
                      competence={competence}
                      estDernier={index === elements.length - 1}
                      estPremier={index === 0}
                      key={competence.id}
                    />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
