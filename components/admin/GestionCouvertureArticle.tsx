"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

const classeChamp =
  "mt-2 min-h-12 w-full rounded-xl border border-aubergine/20 bg-white/70 px-4 py-3 text-encre focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet";

export default function GestionCouvertureArticle({
  articleId,
  imageCouverture,
  texteAltImage,
}: {
  articleId: string;
  imageCouverture: string | null;
  texteAltImage: string | null;
}) {
  const routeur = useRouter();
  const [couvertureActuelle, setCouvertureActuelle] = useState(imageCouverture);
  const [fichier, setFichier] = useState<File | null>(null);
  const [apercu, setApercu] = useState("");
  const [texteAlt, setTexteAlt] = useState(texteAltImage ?? "");
  const [confirmerSuppression, setConfirmerSuppression] = useState(false);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");

  function choisirFichier(nouveauFichier: File | null) {
    setErreur("");
    setSucces("");
    setFichier(nouveauFichier);
    setApercu("");
    if (!nouveauFichier) return;
    if (nouveauFichier.size > 4 * 1024 * 1024) {
      setErreur("L'image doit peser au maximum 4 Mo.");
      return;
    }
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(nouveauFichier.type)
    ) {
      setErreur("Formats acceptés : JPEG, PNG ou WebP.");
      return;
    }
    const lecteur = new FileReader();
    lecteur.onload = () => {
      if (typeof lecteur.result === "string") setApercu(lecteur.result);
    };
    lecteur.readAsDataURL(nouveauFichier);
  }

  async function envoyer() {
    setErreur("");
    setSucces("");
    if (!fichier) {
      setErreur("Choisissez une image de couverture.");
      return;
    }
    if (!texteAlt.trim()) {
      setErreur("Le texte alternatif est obligatoire.");
      return;
    }

    setEnCours(true);
    const donnees = new FormData();
    donnees.set("fichier", fichier);
    donnees.set("texteAlt", texteAlt.trim());
    try {
      const reponse = await fetch(
        `/api/admin/articles/${articleId}/couverture`,
        { method: "POST", body: donnees },
      );
      const resultat = (await reponse.json()) as {
        erreur?: string;
        imageCouverture?: string;
        succes?: string;
      };
      if (!reponse.ok) {
        throw new Error(resultat.erreur ?? "L'envoi de l'image a échoué.");
      }
      setFichier(null);
      setApercu("");
      if (resultat.imageCouverture) {
        setCouvertureActuelle(resultat.imageCouverture);
      }
      setSucces(resultat.succes ?? "La couverture a été enregistrée.");
      routeur.refresh();
    } catch (cause) {
      setErreur(
        cause instanceof Error ? cause.message : "L'envoi de l'image a échoué.",
      );
    } finally {
      setEnCours(false);
    }
  }

  async function supprimer() {
    setErreur("");
    setSucces("");
    setEnCours(true);
    try {
      const reponse = await fetch(
        `/api/admin/articles/${articleId}/couverture`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ confirmation: true }),
        },
      );
      const resultat = (await reponse.json()) as {
        erreur?: string;
        succes?: string;
      };
      if (!reponse.ok) {
        throw new Error(resultat.erreur ?? "La suppression a échoué.");
      }
      setConfirmerSuppression(false);
      setCouvertureActuelle(null);
      setTexteAlt("");
      setSucces(resultat.succes ?? "La couverture a été supprimée.");
      routeur.refresh();
    } catch (cause) {
      setErreur(
        cause instanceof Error ? cause.message : "La suppression a échoué.",
      );
    } finally {
      setEnCours(false);
    }
  }

  return (
    <section
      aria-labelledby="couverture-article-titre"
      className="space-y-5 rounded-2xl border border-aubergine/10 bg-white/55 p-5 sm:p-7"
    >
      <h2
        className="font-serif text-2xl text-aubergine"
        id="couverture-article-titre"
      >
        Image de couverture
      </h2>
      {couvertureActuelle ? (
        <Image
          alt={texteAlt.trim() || texteAltImage || "Image de couverture de l'article"}
          className="h-auto max-h-72 w-full rounded-xl object-cover"
          height={576}
          src={couvertureActuelle}
          width={960}
        />
      ) : null}
      {apercu ? (
        <Image
          alt={texteAlt.trim() || "Aperçu de la couverture sélectionnée"}
          className="h-auto max-h-72 w-full rounded-xl object-cover"
          height={576}
          src={apercu}
          unoptimized
          width={960}
        />
      ) : null}
      <div>
        <label
          className="font-medium text-aubergine"
          htmlFor={`couverture-fichier-${articleId}`}
        >
          Choisir un fichier JPEG, PNG ou WebP (4 Mo maximum)
        </label>
        <input
          accept="image/jpeg,image/png,image/webp"
          className={`${classeChamp} file:mr-3 file:rounded-full file:border-0 file:bg-lilas file:px-4 file:py-2`}
          id={`couverture-fichier-${articleId}`}
          onChange={(event) =>
            choisirFichier(event.currentTarget.files?.[0] ?? null)
          }
          type="file"
        />
      </div>
      <div>
        <label
          className="font-medium text-aubergine"
          htmlFor={`couverture-alt-${articleId}`}
        >
          Texte alternatif
        </label>
        <input
          className={classeChamp}
          id={`couverture-alt-${articleId}`}
          maxLength={300}
          onChange={(event) => setTexteAlt(event.target.value)}
          required
          value={texteAlt}
        />
      </div>
      <div className="flex flex-wrap gap-3">
        <button
          className="inline-flex min-h-11 items-center rounded-full bg-violet px-5 text-sm font-medium text-white hover:bg-aubergine focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet disabled:opacity-60"
          disabled={enCours}
          onClick={envoyer}
          type="button"
        >
          {enCours ? "Envoi en cours…" : couvertureActuelle ? "Remplacer la couverture" : "Envoyer la couverture"}
        </button>
        {couvertureActuelle && !confirmerSuppression ? (
          <button
            className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium text-red-800 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800"
            onClick={() => setConfirmerSuppression(true)}
            type="button"
          >
            Supprimer l&apos;image
          </button>
        ) : null}
      </div>
      {confirmerSuppression ? (
        <div className="space-y-3 rounded-xl border border-red-800/20 bg-red-50 p-4">
          <p className="text-sm text-red-950">
            Supprimer définitivement l&apos;image de couverture de cet article ?
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              className="min-h-10 rounded-full bg-red-800 px-4 text-sm font-medium text-white hover:bg-red-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800 disabled:opacity-60"
              disabled={enCours}
              onClick={supprimer}
              type="button"
            >
              Confirmer la suppression
            </button>
            <button
              className="min-h-10 rounded-full px-4 text-sm text-aubergine hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
              onClick={() => setConfirmerSuppression(false)}
              type="button"
            >
              Annuler
            </button>
          </div>
        </div>
      ) : null}
      <p
        aria-live="polite"
        className={`text-sm ${erreur ? "text-red-800" : "text-green-900"}`}
        role={erreur ? "alert" : "status"}
      >
        {erreur || succes}
      </p>
    </section>
  );
}
