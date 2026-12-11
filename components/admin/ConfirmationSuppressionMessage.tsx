"use client";

import { useState } from "react";
import { supprimerMessage } from "@/app/admin/messages/actions";

export default function ConfirmationSuppressionMessage({
  id,
}: {
  id: string;
}) {
  const [confirmer, setConfirmer] = useState(false);

  if (!confirmer) {
    return (
      <button
        className="inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-medium text-red-800 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800"
        onClick={() => setConfirmer(true)}
        type="button"
      >
        Supprimer
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-red-800/20 bg-red-50 p-3">
      <p className="basis-full text-sm text-red-950">
        Supprimer définitivement ce message ?
      </p>
      <form action={supprimerMessage}>
        <input name="id" type="hidden" value={id} />
        <button
          className="min-h-10 rounded-full bg-red-800 px-4 text-sm font-medium text-white hover:bg-red-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800"
          type="submit"
        >
          Confirmer la suppression
        </button>
      </form>
      <button
        className="min-h-10 rounded-full px-4 text-sm font-medium text-aubergine hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
        onClick={() => setConfirmer(false)}
        type="button"
      >
        Annuler
      </button>
    </div>
  );
}
