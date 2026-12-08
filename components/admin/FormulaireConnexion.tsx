"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export default function FormulaireConnexion() {
  const router = useRouter();
  const [erreur, setErreur] = useState("");
  const [enCours, setEnCours] = useState(false);

  async function traiterConnexion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErreur("");
    setEnCours(true);

    const donnees = new FormData(event.currentTarget);
    const email = String(donnees.get("email") ?? "");
    const password = String(donnees.get("password") ?? "");

    try {
      const resultat = await signIn("credentials", {
        email,
        password,
        redirect: false,
        redirectTo: "/admin",
      });

      if (!resultat || resultat.error) {
        setErreur("Identifiants incorrects");
        return;
      }

      router.replace(resultat.url ?? "/admin");
      router.refresh();
    } finally {
      setEnCours(false);
    }
  }

  return (
    <form className="space-y-6" onSubmit={traiterConnexion}>
      <div>
        <label
          htmlFor="admin-email"
          className="font-medium text-aubergine"
        >
          Adresse e-mail
        </label>
        <input
          autoComplete="username"
          className="mt-2 w-full rounded-md border border-aubergine/20 bg-white/60 px-4 py-3 text-encre focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
          id="admin-email"
          name="email"
          required
          type="email"
        />
      </div>

      <div>
        <label
          htmlFor="admin-password"
          className="font-medium text-aubergine"
        >
          Mot de passe
        </label>
        <input
          autoComplete="current-password"
          className="mt-2 w-full rounded-md border border-aubergine/20 bg-white/60 px-4 py-3 text-encre focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
          id="admin-password"
          name="password"
          required
          type="password"
        />
      </div>

      {erreur ? (
        <p aria-live="assertive" className="text-sm text-red-800" role="alert">
          {erreur}
        </p>
      ) : null}

      <button
        className="inline-flex min-h-12 w-full items-center justify-center rounded-full border border-violet bg-violet px-6 py-3 text-sm font-medium text-white transition-colors hover:border-aubergine hover:bg-aubergine focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet disabled:cursor-wait disabled:opacity-70"
        disabled={enCours}
        type="submit"
      >
        {enCours ? "Connexion en cours…" : "Se connecter"}
      </button>
    </form>
  );
}
