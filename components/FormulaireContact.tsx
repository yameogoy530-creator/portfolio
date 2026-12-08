"use client";

import { useState, type FormEvent } from "react";

type ErreursFormulaire = {
  nom?: string;
  email?: string;
  message?: string;
};

const classeChamp =
  "mt-2 w-full rounded-md border border-aubergine/20 bg-white/60 px-4 py-3 text-encre focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet";

export default function FormulaireContact() {
  const [erreurs, setErreurs] = useState<ErreursFormulaire>({});
  const [confirmation, setConfirmation] = useState("");

  function traiterEnvoi(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setConfirmation("");

    const donnees = new FormData(event.currentTarget);
    if (String(donnees.get("site-web") ?? "").trim()) {
      return;
    }

    const nom = String(donnees.get("nom") ?? "").trim();
    const email = String(donnees.get("email") ?? "").trim();
    const message = String(donnees.get("message") ?? "").trim();
    const nouvellesErreurs: ErreursFormulaire = {};

    if (!nom) {
      nouvellesErreurs.nom = "Veuillez saisir votre nom.";
    }

    if (!email) {
      nouvellesErreurs.email = "Veuillez saisir votre adresse e-mail.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nouvellesErreurs.email = "Veuillez saisir une adresse e-mail valide.";
    }

    if (message.length < 10) {
      nouvellesErreurs.message =
        "Le message doit contenir au moins 10 caractères.";
    }

    setErreurs(nouvellesErreurs);
    if (Object.keys(nouvellesErreurs).length > 0) {
      return;
    }

    // TODO: enregistrer le message en base (phase 4-5).
    setConfirmation(
      "Le formulaire sera relié à la base de données prochainement.",
    );
  }

  return (
    <form
      aria-label="Formulaire de contact"
      className="space-y-6"
      noValidate
      onSubmit={traiterEnvoi}
    >
      <div>
        <label htmlFor="nom" className="font-medium text-aubergine">
          Nom
        </label>
        <input
          autoComplete="name"
          className={classeChamp}
          id="nom"
          name="nom"
          required
          aria-describedby="nom-erreur"
          aria-invalid={Boolean(erreurs.nom)}
        />
        <p
          id="nom-erreur"
          aria-live="polite"
          className="mt-2 min-h-5 text-sm text-red-800"
        >
          {erreurs.nom}
        </p>
      </div>

      <div>
        <label htmlFor="email" className="font-medium text-aubergine">
          Adresse e-mail
        </label>
        <input
          autoComplete="email"
          className={classeChamp}
          id="email"
          name="email"
          type="email"
          required
          aria-describedby="email-erreur"
          aria-invalid={Boolean(erreurs.email)}
        />
        <p
          id="email-erreur"
          aria-live="polite"
          className="mt-2 min-h-5 text-sm text-red-800"
        >
          {erreurs.email}
        </p>
      </div>

      <div>
        <label htmlFor="message" className="font-medium text-aubergine">
          Message
        </label>
        <textarea
          className={`${classeChamp} min-h-36 resize-y`}
          id="message"
          name="message"
          required
          aria-describedby="message-erreur"
          aria-invalid={Boolean(erreurs.message)}
        />
        <p
          id="message-erreur"
          aria-live="polite"
          className="mt-2 min-h-5 text-sm text-red-800"
        >
          {erreurs.message}
        </p>
      </div>

      <div aria-hidden="true" className="sr-only">
        <label htmlFor="site-web">Site web</label>
        <input
          autoComplete="off"
          id="site-web"
          name="site-web"
          tabIndex={-1}
          type="text"
        />
      </div>

      <button
        className="inline-flex min-h-12 items-center justify-center rounded-full border border-violet bg-violet px-6 py-3 text-sm font-medium text-white transition-colors hover:border-aubergine hover:bg-aubergine focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet"
        type="submit"
      >
        Envoyer le message
      </button>

      <p aria-live="polite" className="text-sm leading-6 text-aubergine">
        {confirmation}
      </p>
    </form>
  );
}
