"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useEffect, type FormEvent } from "react";
import type { ImageProjetAdmin } from "@/lib/projets-admin-types";

const tailleMaximale = 4 * 1024 * 1024;
const acceptes = "image/jpeg,image/png,image/webp";

function ApercuFichier({
  fichier,
  texteAlt,
}: {
  fichier: File;
  texteAlt: string;
}) {
  const [url, setUrl] = useState("");

  useEffect(() => {
    const urlTemporaire = URL.createObjectURL(fichier);
    const identifiant = window.setTimeout(() => setUrl(urlTemporaire), 0);
    return () => {
      window.clearTimeout(identifiant);
      URL.revokeObjectURL(urlTemporaire);
    };
  }, [fichier]);

  return url ? (
    <Image
      alt={texteAlt || "Aperçu de l'image sélectionnée"}
      className="h-40 w-full rounded-xl object-cover"
      height={320}
      src={url}
      unoptimized
      width={480}
    />
  ) : (
    <div aria-hidden="true" className="h-40 rounded-xl bg-lilas/50" />
  );
}

export default function GestionImagesProjet({
  projetId,
  imagePrincipale,
  images,
}: {
  projetId: string;
  imagePrincipale: string;
  images: ImageProjetAdmin[];
}) {
  const routeur = useRouter();
  const [imagesActuelles, setImagesActuelles] = useState(images);
  const [urlPrincipaleActuelle, setUrlPrincipaleActuelle] =
    useState(imagePrincipale);
  const [fichierPrincipal, setFichierPrincipal] = useState<File | null>(null);
  const [altPrincipal, setAltPrincipal] = useState("");
  const [capturesEnAttente, setCapturesEnAttente] = useState<
    Array<{ cle: string; fichier: File; texteAlt: string }>
  >([]);
  const [altExistants, setAltExistants] = useState<Record<string, string>>(
    Object.fromEntries(
      images.map((image) => [image.id, image.texteAlt ?? ""]),
    ),
  );
  const [confirmationSuppression, setConfirmationSuppression] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");

  const principaleEnregistree =
    imagesActuelles.find((image) => image.url === urlPrincipaleActuelle) ?? null;
  const capturesEnregistrees = imagesActuelles
    .filter((image) => image.url !== urlPrincipaleActuelle)
    .sort((a, b) => a.ordre - b.ordre);

  function verifierFichier(fichier: File): string | null {
    if (fichier.size > tailleMaximale) {
      return "Chaque image doit peser au maximum 4 Mo.";
    }
    if (
      fichier.type &&
      !["image/jpeg", "image/png", "image/webp"].includes(fichier.type)
    ) {
      return "Formats acceptés : JPEG, PNG ou WebP.";
    }
    return null;
  }

  async function envoyerImage(
    fichier: File,
    texteAlt: string,
    role: "principale" | "capture",
  ): Promise<ImageProjetAdmin> {
    const donnees = new FormData();
    donnees.set("fichier", fichier);
    donnees.set("texteAlt", texteAlt);
    donnees.set("role", role);
    const reponse = await fetch(`/api/admin/projets/${projetId}/images`, {
      method: "POST",
      body: donnees,
    });
    const resultat = (await reponse.json()) as {
      erreur?: string;
      image?: ImageProjetAdmin;
      succes?: string;
    };
    if (!reponse.ok) {
      throw new Error(resultat.erreur ?? "L'envoi de l'image a échoué.");
    }
    if (!resultat.image) {
      throw new Error("L'image a été envoyée, mais sa confirmation est absente.");
    }
    return resultat.image;
  }

  async function envoyerImagePrincipale() {
    if (!fichierPrincipal) {
      setErreur("Choisissez une image principale.");
      return;
    }
    const erreurFichier = verifierFichier(fichierPrincipal);
    if (erreurFichier) {
      setErreur(erreurFichier);
      return;
    }
    if (!altPrincipal.trim()) {
      setErreur("Le texte alternatif de l'image principale est obligatoire.");
      return;
    }

    setEnCours(true);
    setErreur("");
    setSucces("");
    try {
      const image = await envoyerImage(
        fichierPrincipal,
        altPrincipal.trim(),
        "principale",
      );
      setImagesActuelles((imagesExistantes) => [
        ...imagesExistantes.filter(
          (element) => element.url !== urlPrincipaleActuelle,
        ),
        image,
      ]);
      setUrlPrincipaleActuelle(image.url);
      setAltExistants((alts) => ({ ...alts, [image.id]: image.texteAlt ?? "" }));
      setFichierPrincipal(null);
      setAltPrincipal("");
      setSucces("Image principale enregistrée.");
      routeur.refresh();
    } catch (cause) {
      setErreur(
        cause instanceof Error ? cause.message : "L'envoi de l'image a échoué.",
      );
    } finally {
      setEnCours(false);
    }
  }

  async function envoyerCaptures() {
    if (capturesEnAttente.length === 0) {
      setErreur("Choisissez au moins une capture d'écran.");
      return;
    }
    const fichierInvalide = capturesEnAttente.find(
      ({ fichier, texteAlt }) =>
        verifierFichier(fichier) !== null || !texteAlt.trim(),
    );
    if (fichierInvalide) {
      setErreur(
        verifierFichier(fichierInvalide.fichier) ??
          "Le texte alternatif est obligatoire pour chaque capture.",
      );
      return;
    }

    setEnCours(true);
    setErreur("");
    setSucces("");
    let nombreEnvoye = 0;
    try {
      for (const capture of capturesEnAttente) {
        const image = await envoyerImage(
          capture.fichier,
          capture.texteAlt.trim(),
          "capture",
        );
        setImagesActuelles((imagesExistantes) => [...imagesExistantes, image]);
        setAltExistants((alts) => ({ ...alts, [image.id]: image.texteAlt ?? "" }));
        nombreEnvoye += 1;
        setCapturesEnAttente((captures) =>
          captures.filter(({ cle }) => cle !== capture.cle),
        );
      }
      setSucces(
        nombreEnvoye === 1
          ? "Capture d'écran enregistrée."
          : `${nombreEnvoye} captures d'écran enregistrées.`,
      );
      routeur.refresh();
    } catch (cause) {
      setErreur(
        cause instanceof Error ? cause.message : "L'envoi des images a échoué.",
      );
      if (nombreEnvoye > 0) routeur.refresh();
    } finally {
      setEnCours(false);
    }
  }

  async function modifierTexteAlt(
    event: FormEvent<HTMLFormElement>,
    imageId: string,
  ) {
    event.preventDefault();
    const texteAlt = altExistants[imageId]?.trim() ?? "";
    if (!texteAlt) {
      setErreur("Le texte alternatif est obligatoire.");
      return;
    }

    setEnCours(true);
    setErreur("");
    setSucces("");
    try {
      await modifierImage({ imageId, texteAlt });
      setImagesActuelles((imagesExistantes) =>
        imagesExistantes.map((image) =>
          image.id === imageId ? { ...image, texteAlt } : image,
        ),
      );
      setSucces("Texte alternatif enregistré.");
      routeur.refresh();
    } catch (cause) {
      setErreur(
        cause instanceof Error ? cause.message : "La modification a échoué.",
      );
    } finally {
      setEnCours(false);
    }
  }

  async function supprimerImage(imageId: string) {
    setEnCours(true);
    setErreur("");
    setSucces("");
    try {
      const reponse = await fetch(`/api/admin/projets/${projetId}/images`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageId }),
      });
      const resultat = (await reponse.json()) as {
        erreur?: string;
        imageId?: string;
        url?: string;
      };
      if (!reponse.ok) {
        throw new Error(resultat.erreur ?? "La suppression de l'image a échoué.");
      }
      if (resultat.imageId) {
        setImagesActuelles((imagesExistantes) =>
          imagesExistantes.filter((image) => image.id !== resultat.imageId),
        );
      }
      if (resultat.url === urlPrincipaleActuelle) {
        setUrlPrincipaleActuelle("");
      }
      setConfirmationSuppression("");
      setSucces("Image supprimée.");
      routeur.refresh();
    } catch (cause) {
      setErreur(
        cause instanceof Error ? cause.message : "La suppression a échoué.",
      );
    } finally {
      setEnCours(false);
    }
  }

  async function modifierImage(corps: {
    imageIds?: string[];
    imageId?: string;
    texteAlt?: string;
  }) {
    const reponse = await fetch(`/api/admin/projets/${projetId}/images`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corps),
    });
    const resultat = (await reponse.json()) as { erreur?: string };
    if (!reponse.ok) {
      throw new Error(resultat.erreur ?? "La modification a échoué.");
    }
  }

  async function changerOrdre(index: number, direction: -1 | 1) {
    const nouvelIndex = index + direction;
    if (nouvelIndex < 0 || nouvelIndex >= capturesEnregistrees.length) return;

    const imagesTriees = [...capturesEnregistrees];
    [imagesTriees[index], imagesTriees[nouvelIndex]] = [
      imagesTriees[nouvelIndex],
      imagesTriees[index],
    ];

    setEnCours(true);
    setErreur("");
    setSucces("");
    try {
      await modifierImage({
        imageIds: imagesTriees.map((image) => image.id),
      });
      const ordreParId = new Map(
        imagesTriees.map((image, ordre) => [image.id, ordre + 1]),
      );
      setImagesActuelles((imagesExistantes) =>
        imagesExistantes.map((image) => ({
          ...image,
          ordre: ordreParId.get(image.id) ?? image.ordre,
        })),
      );
      setSucces("Ordre des captures mis à jour.");
      routeur.refresh();
    } catch (cause) {
      setErreur(
        cause instanceof Error ? cause.message : "Le changement d'ordre a échoué.",
      );
    } finally {
      setEnCours(false);
    }
  }

  return (
    <section
      aria-labelledby="gestion-images-titre"
      className="space-y-8 border-t border-aubergine/15 pt-8"
    >
      <header>
        <h2
          className="font-serif text-2xl text-aubergine"
          id="gestion-images-titre"
        >
          Images du projet
        </h2>
        <p className="mt-2 text-sm leading-6 text-aubergine/75">
          JPEG, PNG ou WebP, 4 Mo maximum par image. Un texte alternatif est
          obligatoire pour chaque image.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-2">
        <section
          aria-labelledby="image-principale-titre"
          className="space-y-4 rounded-2xl border border-aubergine/10 bg-white/45 p-5"
        >
          <h3
            className="font-medium text-aubergine"
            id="image-principale-titre"
          >
            Image principale
          </h3>
          {principaleEnregistree ? (
            <div className="space-y-3">
              <Image
                alt={principaleEnregistree.texteAlt ?? ""}
                className="h-44 w-full rounded-xl object-cover"
                height={352}
                sizes="(max-width: 1024px) 100vw, 40vw"
                src={principaleEnregistree.url}
                width={640}
              />
              <form
                className="space-y-3"
                onSubmit={(event) =>
                  modifierTexteAlt(event, principaleEnregistree.id)
                }
              >
                <label
                  className="text-sm font-medium text-aubergine"
                  htmlFor={`alt-${principaleEnregistree.id}`}
                >
                  Texte alternatif
                </label>
                <input
                  className="w-full rounded-xl border border-aubergine/20 bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                  id={`alt-${principaleEnregistree.id}`}
                  maxLength={300}
                  onChange={(event) =>
                    setAltExistants((alts) => ({
                      ...alts,
                      [principaleEnregistree.id]: event.target.value,
                    }))
                  }
                  required
                  value={altExistants[principaleEnregistree.id] ?? ""}
                />
                <div className="flex flex-wrap gap-3">
                  <button
                    className="min-h-10 rounded-full border border-aubergine/20 px-4 text-sm font-medium text-aubergine hover:border-violet hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet disabled:opacity-60"
                    disabled={enCours}
                    type="submit"
                  >
                    Enregistrer le texte
                  </button>
                  <button
                    className="min-h-10 rounded-full px-4 text-sm font-medium text-red-800 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800"
                    onClick={() =>
                      setConfirmationSuppression(principaleEnregistree.id)
                    }
                    type="button"
                  >
                    Supprimer l&apos;image
                  </button>
                </div>
              </form>
              {confirmationSuppression === principaleEnregistree.id ? (
                <div className="rounded-xl border border-red-800/20 bg-red-50 p-4">
                  <p className="text-sm text-red-950">
                    Supprimer définitivement cette image principale ?
                  </p>
                  <div className="mt-3 flex gap-3">
                    <button
                      className="min-h-10 rounded-full bg-red-800 px-4 text-sm font-medium text-white hover:bg-red-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800 disabled:opacity-60"
                      disabled={enCours}
                      onClick={() =>
                        supprimerImage(principaleEnregistree.id)
                      }
                      type="button"
                    >
                      Confirmer
                    </button>
                    <button
                      className="min-h-10 rounded-full px-4 text-sm font-medium text-aubergine hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                      onClick={() => setConfirmationSuppression("")}
                      type="button"
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <p className="rounded-xl bg-lilas/50 p-4 text-sm text-aubergine">
              Aucune image principale pour l&apos;instant.
            </p>
          )}
          <label
            className="block text-sm font-medium text-aubergine"
            htmlFor="fichier-principal"
          >
            {principaleEnregistree
              ? "Remplacer l'image principale"
              : "Choisir l'image principale"}
          </label>
          <input
            accept={acceptes}
            className="block w-full text-sm text-aubergine file:mr-4 file:min-h-10 file:rounded-full file:border-0 file:bg-lilas file:px-4 file:font-medium file:text-aubergine focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
            id="fichier-principal"
            onChange={(event) => {
              setFichierPrincipal(event.target.files?.[0] ?? null);
              event.target.value = "";
            }}
            type="file"
          />
          {fichierPrincipal ? (
            <>
              <ApercuFichier fichier={fichierPrincipal} texteAlt={altPrincipal} />
              <label
                className="block text-sm font-medium text-aubergine"
                htmlFor="alt-principal"
              >
                Texte alternatif
              </label>
              <input
                className="w-full rounded-xl border border-aubergine/20 bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                id="alt-principal"
                maxLength={300}
                onChange={(event) => setAltPrincipal(event.target.value)}
                required
                value={altPrincipal}
              />
              <button
                className="min-h-11 rounded-full bg-violet px-5 text-sm font-medium text-white hover:bg-aubergine focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet disabled:opacity-60"
                disabled={enCours || !altPrincipal.trim()}
                onClick={envoyerImagePrincipale}
                type="button"
              >
                Envoyer l&apos;image principale
              </button>
            </>
          ) : null}
        </section>

        <section
          aria-labelledby="captures-titre"
          className="space-y-4 rounded-2xl border border-aubergine/10 bg-white/45 p-5"
        >
          <h3 className="font-medium text-aubergine" id="captures-titre">
            Captures d&apos;écran
          </h3>
          <label
            className="block text-sm font-medium text-aubergine"
            htmlFor="fichiers-captures"
          >
            Ajouter une ou plusieurs captures
          </label>
          <input
            accept={acceptes}
            className="block w-full text-sm text-aubergine file:mr-4 file:min-h-10 file:rounded-full file:border-0 file:bg-lilas file:px-4 file:font-medium file:text-aubergine focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
            id="fichiers-captures"
            multiple
            onChange={(event) => {
              const fichiers = Array.from(event.target.files ?? []);
              setCapturesEnAttente((captures) => [
                ...captures,
                ...fichiers.map((fichier) => ({
                  cle: crypto.randomUUID(),
                  fichier,
                  texteAlt: "",
                })),
              ]);
              event.target.value = "";
            }}
            type="file"
          />
          {capturesEnAttente.length > 0 ? (
            <ul className="space-y-5">
              {capturesEnAttente.map((capture, index) => (
                <li
                  className="space-y-3 rounded-xl border border-aubergine/10 bg-white/70 p-4"
                  key={capture.cle}
                >
                  <ApercuFichier
                    fichier={capture.fichier}
                    texteAlt={capture.texteAlt}
                  />
                  <p className="break-all text-sm font-medium text-aubergine">
                    {capture.fichier.name}
                  </p>
                  <label
                    className="block text-sm font-medium text-aubergine"
                    htmlFor={`alt-capture-${capture.cle}`}
                  >
                    Texte alternatif obligatoire
                  </label>
                  <input
                    className="w-full rounded-xl border border-aubergine/20 bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                    id={`alt-capture-${capture.cle}`}
                    maxLength={300}
                    onChange={(event) =>
                      setCapturesEnAttente((captures) =>
                        captures.map((element) =>
                          element.cle === capture.cle
                            ? { ...element, texteAlt: event.target.value }
                            : element,
                        ),
                      )
                    }
                    required
                    value={capture.texteAlt}
                  />
                  <button
                    className="min-h-10 rounded-full px-3 text-sm font-medium text-red-800 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800"
                    onClick={() =>
                      setCapturesEnAttente((captures) =>
                        captures.filter(({ cle }) => cle !== capture.cle),
                      )
                    }
                    type="button"
                  >
                    Retirer cette capture
                  </button>
                  <span className="sr-only">
                    Fichier {index + 1} sur {capturesEnAttente.length}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
          <button
            className="min-h-11 rounded-full bg-violet px-5 text-sm font-medium text-white hover:bg-aubergine focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet disabled:opacity-60"
            disabled={
              enCours ||
              capturesEnAttente.length === 0 ||
              capturesEnAttente.some(
                ({ fichier, texteAlt }) =>
                  verifierFichier(fichier) !== null || !texteAlt.trim(),
              )
            }
            onClick={envoyerCaptures}
            type="button"
          >
            Envoyer les captures
          </button>
          {capturesEnregistrees.length > 0 ? (
            <ol className="space-y-4 border-t border-aubergine/10 pt-5">
              {capturesEnregistrees.map((image, index) => (
                <li
                  className="space-y-3 rounded-xl border border-aubergine/10 bg-white/70 p-4"
                  key={image.id}
                >
                  <Image
                    alt={image.texteAlt ?? ""}
                    className="h-40 w-full rounded-xl object-cover"
                    height={320}
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    src={image.url}
                    width={480}
                  />
                  <form
                    className="space-y-3"
                    onSubmit={(event) => modifierTexteAlt(event, image.id)}
                  >
                    <label
                      className="block text-sm font-medium text-aubergine"
                      htmlFor={`alt-${image.id}`}
                    >
                      Texte alternatif
                    </label>
                    <input
                      className="w-full rounded-xl border border-aubergine/20 bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                      id={`alt-${image.id}`}
                      maxLength={300}
                      onChange={(event) =>
                        setAltExistants((alts) => ({
                          ...alts,
                          [image.id]: event.target.value,
                        }))
                      }
                      required
                      value={altExistants[image.id] ?? ""}
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        className="min-h-10 rounded-full border border-aubergine/20 px-3 text-sm font-medium text-aubergine hover:border-violet hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet disabled:opacity-60"
                        disabled={enCours}
                        type="submit"
                      >
                        Enregistrer le texte
                      </button>
                      <button
                        className="min-h-10 rounded-full border border-aubergine/20 px-3 text-sm font-medium text-aubergine hover:border-violet hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet disabled:opacity-60"
                        disabled={enCours || index === 0}
                        onClick={() => changerOrdre(index, -1)}
                        type="button"
                      >
                        Monter
                      </button>
                      <button
                        className="min-h-10 rounded-full border border-aubergine/20 px-3 text-sm font-medium text-aubergine hover:border-violet hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet disabled:opacity-60"
                        disabled={
                          enCours || index === capturesEnregistrees.length - 1
                        }
                        onClick={() => changerOrdre(index, 1)}
                        type="button"
                      >
                        Descendre
                      </button>
                      <button
                        className="min-h-10 rounded-full px-3 text-sm font-medium text-red-800 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800"
                        onClick={() =>
                          setConfirmationSuppression(image.id)
                        }
                        type="button"
                      >
                        Supprimer
                      </button>
                    </div>
                  </form>
                  {confirmationSuppression === image.id ? (
                    <div className="rounded-xl border border-red-800/20 bg-red-50 p-4">
                      <p className="text-sm text-red-950">
                        Supprimer définitivement cette capture d&apos;écran ?
                      </p>
                      <div className="mt-3 flex gap-3">
                        <button
                          className="min-h-10 rounded-full bg-red-800 px-4 text-sm font-medium text-white hover:bg-red-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800 disabled:opacity-60"
                          disabled={enCours}
                          onClick={() => supprimerImage(image.id)}
                          type="button"
                        >
                          Confirmer
                        </button>
                        <button
                          className="min-h-10 rounded-full px-4 text-sm font-medium text-aubergine hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                          onClick={() => setConfirmationSuppression("")}
                          type="button"
                        >
                          Annuler
                        </button>
                      </div>
                    </div>
                  ) : null}
                </li>
              ))}
            </ol>
          ) : null}
        </section>
      </div>

      {erreur ? (
        <p
          aria-live="polite"
          className="rounded-xl border border-red-800/20 bg-red-50 px-4 py-3 text-sm text-red-900"
          role="alert"
        >
          {erreur}
        </p>
      ) : null}
      {succes ? (
        <p
          aria-live="polite"
          className="rounded-xl border border-green-800/20 bg-green-50 px-4 py-3 text-sm text-green-900"
          role="status"
        >
          {succes}
        </p>
      ) : null}
    </section>
  );
}
