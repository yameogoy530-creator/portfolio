"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import {
  enregistrerProfil,
  type EtatProfil,
} from "@/app/admin/profil/actions";
import type { Profile } from "@/generated/prisma/client";

const classeChamp =
  "mt-2 min-h-12 w-full rounded-xl border border-aubergine/20 bg-white/70 px-4 py-3 text-encre focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet";

function ErreurChamp({ message }: { message?: string }) {
  return message ? (
    <p className="mt-2 text-sm text-red-800" role="alert">
      {message}
    </p>
  ) : null;
}

export default function FormulaireProfil({
  profil,
}: {
  profil: Profile | null;
}) {
  const routeur = useRouter();
  const [etat, action, enCours] = useActionState<EtatProfil, FormData>(
    enregistrerProfil,
    {},
  );
  const [fichier, setFichier] = useState<File | null>(null);
  const [texteAlt, setTexteAlt] = useState(profil?.photoAlt ?? "");
  const [erreurPhoto, setErreurPhoto] = useState("");
  const [succesPhoto, setSuccesPhoto] = useState("");
  const [envoiPhoto, setEnvoiPhoto] = useState(false);

  async function envoyerPhoto() {
    setErreurPhoto("");
    setSuccesPhoto("");
    if (!fichier) {
      setErreurPhoto("Choisissez une photo à envoyer.");
      return;
    }
    if (fichier.size > 4 * 1024 * 1024) {
      setErreurPhoto("La photo doit peser au maximum 4 Mo.");
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(fichier.type)) {
      setErreurPhoto("Formats acceptés : JPEG, PNG ou WebP.");
      return;
    }
    if (!texteAlt.trim()) {
      setErreurPhoto("Le texte alternatif est obligatoire.");
      return;
    }

    setEnvoiPhoto(true);
    const donnees = new FormData();
    donnees.set("fichier", fichier);
    donnees.set("texteAlt", texteAlt.trim());
    try {
      const reponse = await fetch("/api/admin/profil/photo", {
        method: "POST",
        body: donnees,
      });
      const resultat = (await reponse.json()) as {
        erreur?: string;
        succes?: string;
      };
      if (!reponse.ok) {
        throw new Error(resultat.erreur ?? "L'envoi de la photo a échoué.");
      }
      setFichier(null);
      setSuccesPhoto(resultat.succes ?? "La photo a été enregistrée.");
      routeur.refresh();
    } catch (cause) {
      setErreurPhoto(
        cause instanceof Error ? cause.message : "L'envoi de la photo a échoué.",
      );
    } finally {
      setEnvoiPhoto(false);
    }
  }

  return (
    <div className="mt-8 space-y-10">
      <form action={action} className="space-y-6">
        <div>
          <label className="font-medium text-aubergine" htmlFor="profil-nom">
            Nom affiché
          </label>
          <input
            className={classeChamp}
            defaultValue={profil?.nom ?? ""}
            id="profil-nom"
            maxLength={100}
            name="nom"
          />
          <ErreurChamp message={etat.erreursChamps?.nom} />
        </div>
        <div>
          <label
            className="font-medium text-aubergine"
            htmlFor="profil-accroche"
          >
            Accroche
          </label>
          <input
            className={classeChamp}
            defaultValue={profil?.accroche ?? ""}
            id="profil-accroche"
            maxLength={160}
            name="accroche"
          />
          <ErreurChamp message={etat.erreursChamps?.accroche} />
        </div>
        <div>
          <label
            className="font-medium text-aubergine"
            htmlFor="profil-presentation"
          >
            Présentation courte
          </label>
          <textarea
            className={`${classeChamp} min-h-28`}
            defaultValue={profil?.presentationCourte ?? ""}
            id="profil-presentation"
            maxLength={500}
            name="presentationCourte"
            rows={4}
          />
          <ErreurChamp message={etat.erreursChamps?.presentationCourte} />
        </div>
        <div>
          <label
            className="font-medium text-aubergine"
            htmlFor="profil-a-propos"
          >
            Texte de la page À propos
          </label>
          <textarea
            className={`${classeChamp} min-h-48`}
            defaultValue={profil?.texteAPropos ?? ""}
            id="profil-a-propos"
            maxLength={10000}
            name="texteAPropos"
            rows={8}
          />
          <ErreurChamp message={etat.erreursChamps?.texteAPropos} />
        </div>
        <div>
          <label
            className="font-medium text-aubergine"
            htmlFor="profil-email"
          >
            Adresse e-mail publique (facultative)
          </label>
          <input
            autoComplete="email"
            className={classeChamp}
            defaultValue={profil?.emailPublic ?? ""}
            id="profil-email"
            maxLength={254}
            name="emailPublic"
            type="email"
          />
          <ErreurChamp message={etat.erreursChamps?.emailPublic} />
        </div>
        <button
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-violet px-6 text-sm font-medium text-white hover:bg-aubergine focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet disabled:opacity-60"
          disabled={enCours}
          type="submit"
        >
          {enCours ? "Enregistrement…" : "Enregistrer le profil"}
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

      <section
        aria-labelledby="photo-profil-titre"
        className="rounded-2xl border border-aubergine/10 bg-white/55 p-5 sm:p-7"
      >
        <h2
          className="font-serif text-2xl text-aubergine"
          id="photo-profil-titre"
        >
          Photo du profil
        </h2>
        {profil?.photo ? (
          <Image
            alt={profil.photoAlt ?? ""}
            className="mt-4 h-56 w-44 rounded-xl object-cover"
            height={448}
            src={profil.photo}
            width={352}
          />
        ) : (
          <p className="mt-3 text-sm text-aubergine/75">
            Aucune photo personnalisée n&apos;est enregistrée.
          </p>
        )}
        <div className="mt-5 space-y-4">
          <div>
            <label
              className="font-medium text-aubergine"
              htmlFor="profil-photo-fichier"
            >
              Choisir une photo (JPEG, PNG ou WebP, 4 Mo maximum)
            </label>
            <input
              accept="image/jpeg,image/png,image/webp"
              className={`${classeChamp} file:mr-3 file:rounded-full file:border-0 file:bg-lilas file:px-4 file:py-2`}
              id="profil-photo-fichier"
              onChange={(event) => setFichier(event.target.files?.[0] ?? null)}
              type="file"
            />
          </div>
          <div>
            <label
              className="font-medium text-aubergine"
              htmlFor="profil-photo-alt"
            >
              Texte alternatif
            </label>
            <input
              className={classeChamp}
              maxLength={300}
              onChange={(event) => setTexteAlt(event.target.value)}
              required
              value={texteAlt}
              id="profil-photo-alt"
            />
          </div>
          <button
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-violet px-5 text-sm font-medium text-violet hover:bg-violet hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet disabled:opacity-60"
            disabled={envoiPhoto}
            onClick={envoyerPhoto}
            type="button"
          >
            {envoiPhoto ? "Envoi en cours…" : "Envoyer la photo"}
          </button>
          <p
            aria-live="polite"
            className={`text-sm ${erreurPhoto ? "text-red-800" : "text-green-900"}`}
            role={erreurPhoto ? "alert" : "status"}
          >
            {erreurPhoto || succesPhoto}
          </p>
        </div>
      </section>
    </div>
  );
}
