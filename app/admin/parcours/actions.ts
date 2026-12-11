"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export type EtatActionParcours = {
  succes?: string;
  erreur?: string;
  erreursChamps?: Record<string, string>;
};

type TypeEtape = "FORMATION" | "EXPERIENCE" | "REALISATION";

type DonneesEtape = {
  type: TypeEtape;
  titre: string;
  organisme: string | null;
  lieu: string | null;
  dateDebut: Date;
  dateFin: Date | null;
  enCours: boolean;
  description: string | null;
};

function estTypeEtape(valeur: string): valeur is TypeEtape {
  return (
    valeur === "FORMATION" ||
    valeur === "EXPERIENCE" ||
    valeur === "REALISATION"
  );
}

const uuidValide =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function verifierSessionAdmin() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Accès refusé : connectez-vous pour gérer le parcours.");
  }
}

function champTexte(formData: FormData, nom: string): string {
  const valeur = formData.get(nom);
  return typeof valeur === "string" ? valeur.trim() : "";
}

function lireDate(valeur: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valeur)) return null;
  const date = new Date(`${valeur}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== valeur
    ? null
    : date;
}

function validerEtape(
  formData: FormData,
):
  | { donnees: DonneesEtape }
  | { erreursChamps: Record<string, string> } {
  const typeBrut = champTexte(formData, "type");
  const titre = champTexte(formData, "titre");
  const organisme = champTexte(formData, "organisme");
  const lieu = champTexte(formData, "lieu");
  const dateDebut = lireDate(champTexte(formData, "dateDebut"));
  const enCours = formData.get("enCours") === "on";
  const dateFinBrute = champTexte(formData, "dateFin");
  const dateFin = enCours || !dateFinBrute ? null : lireDate(dateFinBrute);
  const description = champTexte(formData, "description");
  const erreursChamps: Record<string, string> = {};

  if (!estTypeEtape(typeBrut)) {
    erreursChamps.type = "Choisissez un type d'étape valide.";
  }
  if (titre.length < 3 || titre.length > 150) {
    erreursChamps.titre = "Le titre doit contenir entre 3 et 150 caractères.";
  }
  if (!dateDebut) {
    erreursChamps.dateDebut = "Saisissez une date de début valide.";
  }
  if (!enCours && dateFinBrute && !dateFin) {
    erreursChamps.dateFin = "Saisissez une date de fin valide.";
  }
  if (dateDebut && dateFin && dateFin < dateDebut) {
    erreursChamps.dateFin =
      "La date de fin doit être postérieure ou égale à la date de début.";
  }
  if (description.length > 2000) {
    erreursChamps.description =
      "La description ne peut pas dépasser 2 000 caractères.";
  }

  if (Object.keys(erreursChamps).length > 0) return { erreursChamps };
  if (!dateDebut || !estTypeEtape(typeBrut)) {
    return {
      erreursChamps: {
        type: "Les informations de l'étape sont invalides.",
      },
    };
  }

  return {
    donnees: {
      type: typeBrut,
      titre,
      organisme: organisme || null,
      lieu: lieu || null,
      dateDebut,
      dateFin,
      enCours,
      description: description || null,
    },
  };
}

function actualiserParcours() {
  revalidatePath("/parcours");
  revalidatePath("/admin/parcours");
}

function messageErreur(erreur: unknown): string {
  if (
    erreur &&
    typeof erreur === "object" &&
    "code" in erreur &&
    erreur.code === "P2025"
  ) {
    return "Cette étape n'existe plus.";
  }
  return "L'opération a échoué. Vérifiez les informations et réessayez.";
}

export async function creerEtapeParcours(
  _etat: EtatActionParcours,
  formData: FormData,
): Promise<EtatActionParcours> {
  await verifierSessionAdmin();
  const resultat = validerEtape(formData);
  if ("erreursChamps" in resultat) return resultat;

  try {
    await prisma.parcoursEtape.create({ data: resultat.donnees });
    actualiserParcours();
    return { succes: "L'étape a été ajoutée." };
  } catch (erreur) {
    return { erreur: messageErreur(erreur) };
  }
}

export async function modifierEtapeParcours(
  _etat: EtatActionParcours,
  formData: FormData,
): Promise<EtatActionParcours> {
  await verifierSessionAdmin();
  const id = champTexte(formData, "id");
  if (!uuidValide.test(id)) return { erreur: "Identifiant d'étape invalide." };

  const resultat = validerEtape(formData);
  if ("erreursChamps" in resultat) return resultat;

  try {
    await prisma.parcoursEtape.update({
      where: { id },
      data: resultat.donnees,
    });
    actualiserParcours();
    return { succes: "Les modifications ont été enregistrées." };
  } catch (erreur) {
    return { erreur: messageErreur(erreur) };
  }
}

export async function supprimerEtapeParcours(
  _etat: EtatActionParcours,
  formData: FormData,
): Promise<EtatActionParcours> {
  await verifierSessionAdmin();
  const id = champTexte(formData, "id");
  if (!uuidValide.test(id)) return { erreur: "Identifiant d'étape invalide." };

  try {
    await prisma.parcoursEtape.delete({ where: { id } });
    actualiserParcours();
    return { succes: "L'étape a été supprimée." };
  } catch (erreur) {
    return { erreur: messageErreur(erreur) };
  }
}

export async function modifierVisibiliteEtapeParcours(
  _etat: EtatActionParcours,
  formData: FormData,
): Promise<EtatActionParcours> {
  await verifierSessionAdmin();
  const id = champTexte(formData, "id");
  const visibleBrut = champTexte(formData, "visible");
  if (!uuidValide.test(id) || (visibleBrut !== "true" && visibleBrut !== "false")) {
    return { erreur: "Les informations de visibilité sont invalides." };
  }

  try {
    await prisma.parcoursEtape.update({
      where: { id },
      data: { visible: visibleBrut === "true" },
    });
    actualiserParcours();
    return {
      succes:
        visibleBrut === "true"
          ? "L'étape est maintenant affichée."
          : "L'étape est maintenant masquée.",
    };
  } catch (erreur) {
    return { erreur: messageErreur(erreur) };
  }
}
