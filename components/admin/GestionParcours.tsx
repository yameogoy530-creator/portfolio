"use client";

import { useActionState, useState } from "react";
import {
  creerEtapeParcours,
  modifierEtapeParcours,
  modifierVisibiliteEtapeParcours,
  supprimerEtapeParcours,
  type EtatActionParcours,
} from "@/app/admin/parcours/actions";

type TypeEtape = "FORMATION" | "EXPERIENCE" | "REALISATION";

type EtapeAdmin = {
  id: string;
  type: TypeEtape;
  titre: string;
  organisme: string | null;
  lieu: string | null;
  dateDebut: string;
  dateFin: string;
  enCours: boolean;
  description: string | null;
  visible: boolean;
};

const typesEtape: { valeur: TypeEtape; libelle: string }[] = [
  { valeur: "FORMATION", libelle: "Formation" },
  { valeur: "EXPERIENCE", libelle: "Expérience" },
  { valeur: "REALISATION", libelle: "Réalisation" },
];

const classeChamp =
  "mt-2 min-h-12 w-full rounded-xl border border-aubergine/20 bg-white/70 px-4 py-3 text-aubergine focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet";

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

function ErreurChamp({ message }: { message?: string }) {
  return message ? (
    <p className="mt-2 text-sm text-red-800" role="alert">
      {message}
    </p>
  ) : null;
}

function FormulaireEtape({
  etape,
  mode,
}: {
  etape?: EtapeAdmin;
  mode: "ajout" | "modification";
}) {
  const actionServeur =
    mode === "ajout" ? creerEtapeParcours : modifierEtapeParcours;
  const [etat, action, enCours] = useActionState<EtatActionParcours, FormData>(
    actionServeur,
    {},
  );
  const prefixe = etape ? `etape-${etape.id}` : "nouvelle-etape";

  return (
    <form
      action={action}
      className="grid gap-5 rounded-2xl border border-aubergine/10 bg-white/60 p-5 sm:p-7 lg:grid-cols-2"
    >
      {etape ? <input name="id" type="hidden" value={etape.id} /> : null}
      <div>
        <label className="font-medium text-aubergine" htmlFor={`${prefixe}-type`}>
          Type
        </label>
        <select
          className={classeChamp}
          defaultValue={etape?.type ?? "FORMATION"}
          id={`${prefixe}-type`}
          name="type"
          required
        >
          {typesEtape.map((type) => (
            <option key={type.valeur} value={type.valeur}>
              {type.libelle}
            </option>
          ))}
        </select>
        <ErreurChamp message={etat.erreursChamps?.type} />
      </div>
      <div>
        <label className="font-medium text-aubergine" htmlFor={`${prefixe}-titre`}>
          Titre
        </label>
        <input
          className={classeChamp}
          defaultValue={etape?.titre ?? ""}
          id={`${prefixe}-titre`}
          maxLength={150}
          minLength={3}
          name="titre"
          required
        />
        <ErreurChamp message={etat.erreursChamps?.titre} />
      </div>
      <div>
        <label
          className="font-medium text-aubergine"
          htmlFor={`${prefixe}-organisme`}
        >
          Organisme <span className="font-normal text-aubergine/70">(facultatif)</span>
        </label>
        <input
          className={classeChamp}
          defaultValue={etape?.organisme ?? ""}
          id={`${prefixe}-organisme`}
          name="organisme"
        />
      </div>
      <div>
        <label className="font-medium text-aubergine" htmlFor={`${prefixe}-lieu`}>
          Lieu <span className="font-normal text-aubergine/70">(facultatif)</span>
        </label>
        <input
          className={classeChamp}
          defaultValue={etape?.lieu ?? ""}
          id={`${prefixe}-lieu`}
          name="lieu"
        />
      </div>
      <div>
        <label
          className="font-medium text-aubergine"
          htmlFor={`${prefixe}-date-debut`}
        >
          Date de début
        </label>
        <input
          className={classeChamp}
          defaultValue={etape?.dateDebut ?? ""}
          id={`${prefixe}-date-debut`}
          name="dateDebut"
          required
          type="date"
        />
        <ErreurChamp message={etat.erreursChamps?.dateDebut} />
      </div>
      <div>
        <label
          className="font-medium text-aubergine"
          htmlFor={`${prefixe}-date-fin`}
        >
          Date de fin{" "}
          <span className="font-normal text-aubergine/70">
            (facultative, ignorée si en cours)
          </span>
        </label>
        <input
          className={classeChamp}
          defaultValue={etape?.dateFin ?? ""}
          id={`${prefixe}-date-fin`}
          name="dateFin"
          type="date"
        />
        <ErreurChamp message={etat.erreursChamps?.dateFin} />
      </div>
      <div className="flex items-center gap-3 lg:col-span-2">
        <input
          className="h-5 w-5 accent-violet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
          defaultChecked={etape?.enCours ?? false}
          id={`${prefixe}-en-cours`}
          name="enCours"
          type="checkbox"
        />
        <label className="font-medium text-aubergine" htmlFor={`${prefixe}-en-cours`}>
          Cette étape est en cours
        </label>
      </div>
      <div className="lg:col-span-2">
        <label
          className="font-medium text-aubergine"
          htmlFor={`${prefixe}-description`}
        >
          Description{" "}
          <span className="font-normal text-aubergine/70">(facultative)</span>
        </label>
        <textarea
          className={`${classeChamp} min-h-32`}
          defaultValue={etape?.description ?? ""}
          id={`${prefixe}-description`}
          maxLength={2000}
          name="description"
          rows={5}
        />
        <ErreurChamp message={etat.erreursChamps?.description} />
      </div>
      <div className="lg:col-span-2">
        <button
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-violet px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-aubergine focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet disabled:opacity-60"
          disabled={enCours}
          type="submit"
        >
          {enCours
            ? "Enregistrement…"
            : mode === "ajout"
              ? "Ajouter l’étape"
              : "Enregistrer les modifications"}
        </button>
        <MessageAction erreur={etat.erreur} succes={etat.succes} />
      </div>
    </form>
  );
}

function ActionsEtape({ etape }: { etape: EtapeAdmin }) {
  const [confirmer, setConfirmer] = useState(false);
  const [etatSuppression, actionSuppression, suppressionEnCours] = useActionState(
    supprimerEtapeParcours,
    {},
  );
  const [etatVisibilite, actionVisibilite, visibiliteEnCours] = useActionState(
    modifierVisibiliteEtapeParcours,
    {},
  );

  return (
    <div className="mt-4 flex flex-wrap items-start gap-3">
      <form action={actionVisibilite}>
        <input name="id" type="hidden" value={etape.id} />
        <input
          name="visible"
          type="hidden"
          value={etape.visible ? "false" : "true"}
        />
        <button
          className="min-h-10 rounded-full border border-aubergine/20 px-4 text-sm font-medium text-aubergine hover:border-violet hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet disabled:opacity-60"
          disabled={visibiliteEnCours}
          type="submit"
        >
          {visibiliteEnCours
            ? "Mise à jour…"
            : etape.visible
              ? "Masquer"
              : "Afficher"}
        </button>
        <MessageAction
          erreur={etatVisibilite.erreur}
          succes={etatVisibilite.succes}
        />
      </form>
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
            Supprimer « {etape.titre} » ? Cette action est définitive.
          </p>
          <form action={actionSuppression} className="flex flex-wrap gap-2">
            <input name="id" type="hidden" value={etape.id} />
            <button
              className="min-h-10 rounded-full bg-red-800 px-3 text-sm font-medium text-white hover:bg-red-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800 disabled:opacity-60"
              disabled={suppressionEnCours}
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
      <MessageAction
        erreur={etatSuppression.erreur}
        succes={etatSuppression.succes}
      />
    </div>
  );
}

function formaterMoisAnnee(date: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00.000Z`));
}

function periode(etape: EtapeAdmin): string {
  const debut = formaterMoisAnnee(etape.dateDebut);
  if (etape.enCours) return `${debut} – en cours`;
  return etape.dateFin ? `${debut} – ${formaterMoisAnnee(etape.dateFin)}` : debut;
}

export default function GestionParcours({ etapes }: { etapes: EtapeAdmin[] }) {
  return (
    <div className="mt-10 space-y-12">
      <section aria-labelledby="ajouter-etape">
        <h2
          className="mb-5 font-serif text-2xl text-aubergine sm:text-3xl"
          id="ajouter-etape"
        >
          Ajouter une étape
        </h2>
        <FormulaireEtape mode="ajout" />
      </section>

      <section aria-labelledby="etapes-enregistrees">
        <h2
          className="mb-5 font-serif text-2xl text-aubergine sm:text-3xl"
          id="etapes-enregistrees"
        >
          Étapes enregistrées
        </h2>
        {etapes.length === 0 ? (
          <p className="rounded-2xl border border-aubergine/10 bg-white/60 p-8 text-aubergine">
            Aucune étape pour l&apos;instant
          </p>
        ) : (
          <ul className="space-y-6">
            {etapes.map((etape) => (
              <li
                className="rounded-2xl border border-aubergine/10 bg-white/55 p-5 sm:p-7"
                key={etape.id}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-[0.14em] text-aubergine/75">
                      {typesEtape.find((type) => type.valeur === etape.type)?.libelle}
                    </p>
                    <h3 className="mt-2 font-serif text-xl text-aubergine">
                      {etape.titre}
                    </h3>
                    <p className="mt-2 text-sm text-aubergine/85">
                      {[etape.organisme, etape.lieu].filter(Boolean).join(" · ") ||
                        "Aucun organisme ni lieu renseigné"}
                    </p>
                    <p className="mt-1 text-sm text-aubergine/85">{periode(etape)}</p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      etape.visible
                        ? "bg-sauge text-aubergine"
                        : "bg-ocre/30 text-aubergine"
                    }`}
                  >
                    {etape.visible ? "Visible" : "Masqué"}
                  </span>
                </div>
                <details className="mt-5">
                  <summary className="min-h-10 w-fit cursor-pointer rounded-lg py-2 text-sm font-medium text-violet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet">
                    Modifier l’étape
                  </summary>
                  <div className="mt-4">
                    <FormulaireEtape etape={etape} mode="modification" />
                  </div>
                </details>
                <ActionsEtape etape={etape} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
