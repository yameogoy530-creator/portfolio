"use client";

import { useActionState } from "react";
import {
  enregistrerParametres,
  type EtatParametres,
} from "@/app/admin/parametres/actions";

const classeChamp =
  "mt-2 min-h-12 w-full rounded-xl border border-aubergine/20 bg-white/70 px-4 py-3 text-encre focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet";

export default function FormulaireParametres({
  titreSite,
  description,
}: {
  titreSite: string;
  description: string;
}) {
  const [etat, action, enCours] = useActionState<EtatParametres, FormData>(
    enregistrerParametres,
    {},
  );

  return (
    <form action={action} className="mt-8 max-w-3xl space-y-6">
      <div>
        <label className="font-medium text-aubergine" htmlFor="titre-site">
          Titre du site
        </label>
        <input
          className={classeChamp}
          defaultValue={titreSite}
          id="titre-site"
          maxLength={100}
          name="titreSite"
          required
        />
        {etat.erreursChamps?.titreSite ? (
          <p className="mt-2 text-sm text-red-800" role="alert">
            {etat.erreursChamps.titreSite}
          </p>
        ) : null}
      </div>
      <div>
        <label className="font-medium text-aubergine" htmlFor="description-site">
          Description du site
        </label>
        <textarea
          className={`${classeChamp} min-h-32`}
          defaultValue={description}
          id="description-site"
          maxLength={300}
          name="description"
          required
          rows={5}
        />
        {etat.erreursChamps?.description ? (
          <p className="mt-2 text-sm text-red-800" role="alert">
            {etat.erreursChamps.description}
          </p>
        ) : null}
        <p className="mt-2 text-sm text-aubergine/70">
          300 caractères maximum.
        </p>
      </div>
      <button
        className="inline-flex min-h-12 items-center justify-center rounded-full bg-violet px-6 text-sm font-medium text-white hover:bg-aubergine focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet disabled:opacity-60"
        disabled={enCours}
        type="submit"
      >
        {enCours ? "Enregistrement…" : "Enregistrer les paramètres"}
      </button>
      {etat.erreur || etat.succes ? (
        <p
          aria-live="polite"
          className={`text-sm ${etat.erreur ? "text-red-800" : "text-green-900"}`}
          role={etat.erreur ? "alert" : "status"}
        >
          {etat.erreur ?? etat.succes}
        </p>
      ) : null}
    </form>
  );
}
