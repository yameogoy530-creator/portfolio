"use client";

import {
  useActionState,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  envoyerMessage,
  type EtatEnvoiMessage,
} from "@/app/contact/actions";

type ErreursFormulaire = {
  nom?: string;
  email?: string;
  message?: string;
};

const classeChamp =
  "mt-2 w-full rounded-md border border-aubergine/20 bg-white/60 px-4 py-3 text-encre focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet";

export default function FormulaireContact() {
  const [erreurs, setErreurs] = useState<ErreursFormulaire>({});
  const [longueurMessage, setLongueurMessage] = useState(0);
  const formulaireRef = useRef<HTMLFormElement>(null);
  const [etat, action, enCours] = useActionState(
    async (
      etatPrecedent: EtatEnvoiMessage,
      formData: FormData,
    ): Promise<EtatEnvoiMessage> => {
      const resultat = await envoyerMessage(etatPrecedent, formData);
      if (resultat.succes) {
        formulaireRef.current?.reset();
        setErreurs({});
        setLongueurMessage(0);
      }
      return resultat;
    },
    {},
  );

  function traiterEnvoi(event: FormEvent<HTMLFormElement>) {
    const donnees = new FormData(event.currentTarget);
    if (String(donnees.get("site-web") ?? "").trim()) {
      setErreurs({});
      return;
    }

    const nom = String(donnees.get("nom") ?? "").trim();
    const email = String(donnees.get("email") ?? "").trim();
    const message = String(donnees.get("message") ?? "").trim();
    const nouvellesErreurs: ErreursFormulaire = {};

    if (nom.length < 2 || nom.length > 100) {
      nouvellesErreurs.nom = "Le nom doit contenir entre 2 et 100 caractères.";
    }

    if (!email) {
      nouvellesErreurs.email = "Veuillez saisir votre adresse e-mail.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nouvellesErreurs.email = "Veuillez saisir une adresse e-mail valide.";
    }

    if (message.length < 10) {
      nouvellesErreurs.message =
        "Le message doit contenir au moins 10 caractères.";
    } else if (message.length > 2000) {
      nouvellesErreurs.message =
        "Le message ne peut pas dépasser 2 000 caractères.";
    }

    setErreurs(nouvellesErreurs);
    if (Object.keys(nouvellesErreurs).length > 0) {
      event.preventDefault();
    }
  }

  function erreurPour(champ: keyof ErreursFormulaire) {
    return erreurs[champ] ?? etat.erreursChamps?.[champ];
  }

  return (
    <form
      aria-label="Formulaire de contact"
      action={action}
      className="space-y-6"
      noValidate
      onSubmit={traiterEnvoi}
      ref={formulaireRef}
    >
      <div>
        <label htmlFor="nom" className="font-medium text-aubergine">
          Nom
        </label>
        <input
          autoComplete="name"
          className={classeChamp}
          id="nom"
          maxLength={100}
          minLength={2}
          name="nom"
          required
          aria-describedby="nom-erreur"
          aria-invalid={Boolean(erreurPour("nom"))}
        />
        <p
          id="nom-erreur"
          aria-live="polite"
          className="mt-2 min-h-5 text-sm text-red-800"
        >
          {erreurPour("nom")}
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
          maxLength={254}
          name="email"
          type="email"
          required
          aria-describedby="email-erreur"
          aria-invalid={Boolean(erreurPour("email"))}
        />
        <p
          id="email-erreur"
          aria-live="polite"
          className="mt-2 min-h-5 text-sm text-red-800"
        >
          {erreurPour("email")}
        </p>
      </div>

      <div>
        <label htmlFor="message" className="font-medium text-aubergine">
          Message
        </label>
        <textarea
          className={`${classeChamp} min-h-36 resize-y`}
          id="message"
          maxLength={2000}
          minLength={10}
          name="message"
          required
          aria-describedby="message-erreur"
          aria-invalid={Boolean(erreurPour("message"))}
          onChange={(event) => setLongueurMessage(event.target.value.length)}
        />
        <p
          id="message-erreur"
          aria-live="polite"
          className="mt-2 min-h-5 text-sm text-red-800"
        >
          {erreurPour("message")}
        </p>
        <p aria-live="polite" className="mt-1 text-right text-xs text-aubergine/70">
          {longueurMessage} / 2 000 caractères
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
        className="inline-flex min-h-12 items-center justify-center rounded-full border border-violet bg-violet px-6 py-3 text-sm font-medium text-white transition-colors hover:border-aubergine hover:bg-aubergine focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet disabled:cursor-not-allowed disabled:opacity-60"
        disabled={enCours}
        type="submit"
      >
        {enCours ? "Envoi en cours…" : "Envoyer le message"}
      </button>

      <p
        aria-live="polite"
        className={`text-sm leading-6 ${
          etat.erreur ? "text-red-800" : "text-aubergine"
        }`}
        role={etat.erreur ? "alert" : "status"}
      >
        {etat.succes ?? etat.erreur}
      </p>
    </form>
  );
}
