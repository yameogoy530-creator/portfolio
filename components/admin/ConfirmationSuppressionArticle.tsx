"use client";

import { useActionState, useState } from "react";
import {
  supprimerArticle,
  type EtatFormulaireArticle,
} from "@/app/admin/articles/actions";

export default function ConfirmationSuppressionArticle({
  id,
  titre,
}: {
  id: string;
  titre: string;
}) {
  const [confirmer, setConfirmer] = useState(false);
  const [etat, action, enCours] = useActionState<EtatFormulaireArticle, FormData>(
    supprimerArticle,
    {},
  );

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
        <div className="min-w-60 space-y-2 rounded-xl border border-red-800/20 bg-red-50 p-3">
          <p className="text-sm text-red-950">
            Supprimer « {titre} » ? Cette action est définitive.
          </p>
          <form action={action} className="flex flex-wrap gap-2">
            <input name="id" type="hidden" value={id} />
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
      {etat.erreur ? (
        <p aria-live="polite" className="mt-2 text-sm text-red-800" role="alert">
          {etat.erreur}
        </p>
      ) : null}
    </div>
  );
}
