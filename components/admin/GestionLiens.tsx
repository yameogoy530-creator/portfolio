"use client";

import { useActionState, useState } from "react";
import {
  basculerVisibiliteLien,
  creerLien,
  modifierLien,
  reordonnerLien,
  supprimerLien,
  type EtatLien,
} from "@/app/admin/liens/actions";

type LienAdmin = {
  id: string;
  plateforme: string;
  libelle: string;
  url: string;
  ordre: number;
  visible: boolean;
};

const classeChamp =
  "mt-2 min-h-11 w-full rounded-xl border border-aubergine/20 bg-white/70 px-4 py-2 text-encre focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet";

function Champ({
  id,
  label,
  name,
  value,
  maxLength,
  type = "text",
}: {
  id: string;
  label: string;
  name: string;
  value?: string;
  maxLength: number;
  type?: "text" | "url";
}) {
  return (
    <div>
      <label className="text-sm font-medium text-aubergine" htmlFor={id}>
        {label}
      </label>
      <input
        className={classeChamp}
        defaultValue={value}
        id={id}
        maxLength={maxLength}
        name={name}
        required
        type={type}
      />
    </div>
  );
}

function FormulaireNouveauLien() {
  const [etat, action, enCours] = useActionState<EtatLien, FormData>(
    creerLien,
    {},
  );
  return (
    <form
      action={action}
      className="grid gap-4 rounded-2xl border border-aubergine/10 bg-white/60 p-5 sm:grid-cols-2 sm:p-7"
    >
      <Champ id="nouveau-plateforme" label="Plateforme" name="plateforme" maxLength={60} />
      <Champ id="nouveau-libelle" label="Libellé affiché" name="libelle" maxLength={80} />
      <div className="sm:col-span-2">
        <Champ
          id="nouveau-url"
          label="Adresse (http://, https:// ou mailto:)"
          name="url"
          maxLength={500}
        />
      </div>
      {etat.erreursChamps ? (
        <ul className="space-y-1 text-sm text-red-800 sm:col-span-2" role="alert">
          {Object.values(etat.erreursChamps).map((erreur) => (
            <li key={erreur}>{erreur}</li>
          ))}
        </ul>
      ) : null}
      <div className="sm:col-span-2">
        <button
          className="inline-flex min-h-11 items-center rounded-full bg-violet px-5 text-sm font-medium text-white hover:bg-aubergine focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet disabled:opacity-60"
          disabled={enCours}
          type="submit"
        >
          {enCours ? "Ajout en cours…" : "Ajouter un lien"}
        </button>
        <MessageAction erreur={etat.erreur} succes={etat.succes} />
      </div>
    </form>
  );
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
      className={`mt-2 text-sm ${erreur ? "text-red-800" : "text-green-900"}`}
      role={erreur ? "alert" : "status"}
    >
      {erreur ?? succes}
    </p>
  );
}

function ConfirmationSuppressionLien({ id, libelle }: { id: string; libelle: string }) {
  const [confirmer, setConfirmer] = useState(false);
  return confirmer ? (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-red-800/20 bg-red-50 p-3">
      <p className="basis-full text-sm text-red-950">
        Supprimer « {libelle} » ? Cette action est définitive.
      </p>
      <form action={supprimerLien}>
        <input name="id" type="hidden" value={id} />
        <button
          className="min-h-10 rounded-full bg-red-800 px-4 text-sm font-medium text-white hover:bg-red-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800"
          type="submit"
        >
          Confirmer la suppression
        </button>
      </form>
      <button
        className="min-h-10 rounded-full px-4 text-sm text-aubergine hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
        onClick={() => setConfirmer(false)}
        type="button"
      >
        Annuler
      </button>
    </div>
  ) : (
    <button
      className="min-h-10 rounded-full px-3 text-sm font-medium text-red-800 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800"
      onClick={() => setConfirmer(true)}
      type="button"
    >
      Supprimer
    </button>
  );
}

function LigneLien({
  lien,
  index,
  nombreLiens,
}: {
  lien: LienAdmin;
  index: number;
  nombreLiens: number;
}) {
  const [etat, action, enCours] = useActionState<EtatLien, FormData>(
    modifierLien,
    {},
  );
  return (
    <li className="space-y-4 rounded-2xl border border-aubergine/10 bg-white/60 p-5">
      <form action={action} className="grid gap-4 sm:grid-cols-2">
        <input name="id" type="hidden" value={lien.id} />
        <Champ
          id={`plateforme-${lien.id}`}
          label="Plateforme"
          name="plateforme"
          value={lien.plateforme}
          maxLength={60}
        />
        <Champ
          id={`libelle-${lien.id}`}
          label="Libellé affiché"
          name="libelle"
          value={lien.libelle}
          maxLength={80}
        />
        <div className="sm:col-span-2">
          <Champ
            id={`url-${lien.id}`}
            label="Adresse"
            name="url"
            value={lien.url}
            maxLength={500}
          />
        </div>
        {etat.erreursChamps ? (
          <ul className="space-y-1 text-sm text-red-800 sm:col-span-2" role="alert">
            {Object.values(etat.erreursChamps).map((erreur) => (
              <li key={erreur}>{erreur}</li>
            ))}
          </ul>
        ) : null}
        <div className="sm:col-span-2">
          <button
            className="inline-flex min-h-10 items-center rounded-full bg-violet px-4 text-sm font-medium text-white hover:bg-aubergine focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet disabled:opacity-60"
            disabled={enCours}
            type="submit"
          >
            Enregistrer
          </button>
          <MessageAction erreur={etat.erreur} succes={etat.succes} />
        </div>
      </form>
      <div className="flex flex-wrap items-center gap-2 border-t border-aubergine/10 pt-4">
        <form action={basculerVisibiliteLien}>
          <input name="id" type="hidden" value={lien.id} />
          <input name="visible" type="hidden" value={String(!lien.visible)} />
          <button
            className="min-h-10 rounded-full border border-aubergine/20 px-4 text-sm font-medium text-aubergine hover:border-violet hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
            type="submit"
          >
            {lien.visible ? "Masquer" : "Afficher"}
          </button>
        </form>
        <form action={reordonnerLien}>
          <input name="id" type="hidden" value={lien.id} />
          <button
            className="min-h-10 rounded-full border border-aubergine/20 px-4 text-sm font-medium text-aubergine hover:border-violet hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet disabled:opacity-50"
            disabled={index === 0}
            name="direction"
            type="submit"
            value="monter"
          >
            Monter
          </button>
        </form>
        <form action={reordonnerLien}>
          <input name="id" type="hidden" value={lien.id} />
          <button
            className="min-h-10 rounded-full border border-aubergine/20 px-4 text-sm font-medium text-aubergine hover:border-violet hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet disabled:opacity-50"
            disabled={index === nombreLiens - 1}
            name="direction"
            type="submit"
            value="descendre"
          >
            Descendre
          </button>
        </form>
        <ConfirmationSuppressionLien id={lien.id} libelle={lien.libelle} />
        <span className="ml-auto text-xs text-aubergine/65">
          {lien.visible ? "Visible publiquement" : "Masqué"}
        </span>
      </div>
    </li>
  );
}

export default function GestionLiens({ liens }: { liens: LienAdmin[] }) {
  return (
    <div className="mt-10 space-y-12">
      <section aria-labelledby="ajouter-lien">
        <h2 className="mb-5 font-serif text-2xl text-aubergine" id="ajouter-lien">
          Ajouter un lien
        </h2>
        <FormulaireNouveauLien />
      </section>
      <section aria-labelledby="liens-enregistres">
        <h2 className="mb-5 font-serif text-2xl text-aubergine" id="liens-enregistres">
          Liens enregistrés
        </h2>
        {liens.length === 0 ? (
          <p className="rounded-2xl border border-aubergine/10 bg-white/60 p-8 text-aubergine">
            Aucun lien enregistré.
          </p>
        ) : (
          <ul className="space-y-4">
            {liens.map((lien, index) => (
              <LigneLien
                index={index}
                key={lien.id}
                lien={lien}
                nombreLiens={liens.length}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
