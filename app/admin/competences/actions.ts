"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

type EtatActionCompetence = {
  succes?: string;
  erreur?: string;
  erreursChamps?: Record<string, string>;
};

type DonneesCompetence = {
  nom: string;
  categorieId: string;
  nouvelleCategorie: string;
  statut: "MAITRISE" | "EN_PRATIQUE" | "EN_APPRENTISSAGE";
};

const uuidValide =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function estStatutCompetence(
  valeur: string,
): valeur is DonneesCompetence["statut"] {
  return (
    valeur === "MAITRISE" ||
    valeur === "EN_PRATIQUE" ||
    valeur === "EN_APPRENTISSAGE"
  );
}

async function verifierSessionAdmin() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Accès refusé : connectez-vous pour gérer les compétences.");
  }
}

function valeurTexte(formData: FormData, nom: string): string {
  const valeur = formData.get(nom);
  return typeof valeur === "string" ? valeur.trim() : "";
}

function validerCompetence(
  formData: FormData,
):
  | { donnees: DonneesCompetence }
  | { erreursChamps: Record<string, string> } {
  const nom = valeurTexte(formData, "nom");
  const categorieId = valeurTexte(formData, "categorieId");
  const nouvelleCategorie = valeurTexte(formData, "nouvelleCategorie");
  const statut = valeurTexte(formData, "statut");
  const statutValide = estStatutCompetence(statut) ? statut : null;
  const erreursChamps: Record<string, string> = {};

  if (!nom || nom.length > 100) {
    erreursChamps.nom = "Le nom est obligatoire (100 caractères maximum).";
  }
  if (nouvelleCategorie.length > 100) {
    erreursChamps.categorie =
      "La catégorie ne peut pas dépasser 100 caractères.";
  } else if (
    !nouvelleCategorie &&
    (!uuidValide.test(categorieId) || !categorieId)
  ) {
    erreursChamps.categorie =
      "Choisissez une catégorie ou saisissez-en une nouvelle.";
  }
  if (!statutValide) {
    erreursChamps.statut = "Choisissez un statut valide.";
  }

  if (Object.keys(erreursChamps).length > 0) {
    return { erreursChamps };
  }
  if (!statutValide) {
    return { erreursChamps: { statut: "Choisissez un statut valide." } };
  }

  return {
    donnees: {
      nom,
      categorieId,
      nouvelleCategorie,
      statut: statutValide,
    },
  };
}

async function obtenirCategorieId(donnees: DonneesCompetence): Promise<string> {
  if (donnees.nouvelleCategorie) {
    const categorie = await prisma.category.upsert({
      where: { nom: donnees.nouvelleCategorie },
      create: { nom: donnees.nouvelleCategorie },
      update: {},
      select: { id: true },
    });
    return categorie.id;
  }

  const categorie = await prisma.category.findUnique({
    where: { id: donnees.categorieId },
    select: { id: true },
  });
  if (!categorie) {
    throw new Error("La catégorie sélectionnée n'existe plus.");
  }
  return categorie.id;
}

function messageErreur(erreur: unknown): string {
  if (
    erreur &&
    typeof erreur === "object" &&
    "code" in erreur &&
    erreur.code === "P2025"
  ) {
    return "Cette compétence n'existe plus.";
  }
  if (
    erreur instanceof Error &&
    erreur.message === "La catégorie sélectionnée n'existe plus."
  ) {
    return erreur.message;
  }
  return "L'opération a échoué. Vérifiez les informations et réessayez.";
}

function actualiserCompetences() {
  revalidatePath("/competences");
  revalidatePath("/admin/competences");
  revalidatePath("/admin");
}

export async function creerCompetence(
  _etatPrecedent: EtatActionCompetence,
  formData: FormData,
): Promise<EtatActionCompetence> {
  await verifierSessionAdmin();
  const resultat = validerCompetence(formData);
  if ("erreursChamps" in resultat) {
    return { erreursChamps: resultat.erreursChamps };
  }

  try {
    const donnees = resultat.donnees;
    const categorieId = await obtenirCategorieId(donnees);
    const derniereCompetence = await prisma.skill.findFirst({
      where: { categorieId },
      orderBy: { ordre: "desc" },
      select: { ordre: true },
    });

    await prisma.skill.create({
      data: {
        nom: donnees.nom,
        categorieId,
        statut: donnees.statut,
        ordre: (derniereCompetence?.ordre ?? -1) + 1,
      },
    });
    actualiserCompetences();
    return { succes: "La compétence a été ajoutée." };
  } catch (erreur) {
    return { erreur: messageErreur(erreur) };
  }
}

export async function modifierCompetence(
  _etatPrecedent: EtatActionCompetence,
  formData: FormData,
): Promise<EtatActionCompetence> {
  await verifierSessionAdmin();
  const id = valeurTexte(formData, "id");
  if (!uuidValide.test(id)) {
    return { erreur: "Identifiant de compétence invalide." };
  }

  const resultat = validerCompetence(formData);
  if ("erreursChamps" in resultat) {
    return { erreursChamps: resultat.erreursChamps };
  }

  try {
    const competenceExistante = await prisma.skill.findUnique({
      where: { id },
      select: { categorieId: true, ordre: true },
    });
    if (!competenceExistante) {
      return { erreur: "Cette compétence n'existe plus." };
    }

    const donnees = resultat.donnees;
    const categorieId = await obtenirCategorieId(donnees);
    const derniereCompetence =
      categorieId === competenceExistante.categorieId
        ? null
        : await prisma.skill.findFirst({
            where: { categorieId },
            orderBy: { ordre: "desc" },
            select: { ordre: true },
          });

    await prisma.skill.update({
      where: { id },
      data: {
        nom: donnees.nom,
        categorieId,
        statut: donnees.statut,
        ordre:
          categorieId === competenceExistante.categorieId
            ? competenceExistante.ordre
            : (derniereCompetence?.ordre ?? -1) + 1,
      },
    });
    actualiserCompetences();
    return { succes: "Les modifications ont été enregistrées." };
  } catch (erreur) {
    return { erreur: messageErreur(erreur) };
  }
}

export async function supprimerCompetence(
  _etatPrecedent: EtatActionCompetence,
  formData: FormData,
): Promise<EtatActionCompetence> {
  await verifierSessionAdmin();
  const id = valeurTexte(formData, "id");
  if (!uuidValide.test(id)) {
    return { erreur: "Identifiant de compétence invalide." };
  }

  try {
    await prisma.skill.delete({ where: { id } });
    actualiserCompetences();
    return { succes: "La compétence a été supprimée." };
  } catch (erreur) {
    return { erreur: messageErreur(erreur) };
  }
}

export async function reordonnerCompetence(
  _etatPrecedent: EtatActionCompetence,
  formData: FormData,
): Promise<EtatActionCompetence> {
  await verifierSessionAdmin();
  const id = valeurTexte(formData, "id");
  const direction = valeurTexte(formData, "direction");
  if (!uuidValide.test(id) || (direction !== "monter" && direction !== "descendre")) {
    return { erreur: "Informations de réorganisation invalides." };
  }

  try {
    const competence = await prisma.skill.findUnique({
      where: { id },
      select: { categorieId: true },
    });
    if (!competence) {
      return { erreur: "Cette compétence n'existe plus." };
    }

    const competencesCategorie = await prisma.skill.findMany({
      where: { categorieId: competence.categorieId },
      orderBy: [{ ordre: "asc" }, { nom: "asc" }, { id: "asc" }],
      select: { id: true },
    });
    const index = competencesCategorie.findIndex((element) => element.id === id);
    const indexVoisin = direction === "monter" ? index - 1 : index + 1;
    if (indexVoisin < 0 || indexVoisin >= competencesCategorie.length) {
      return { succes: "La compétence est déjà à cette position." };
    }

    const elementsOrdonnes = [...competencesCategorie];
    [elementsOrdonnes[index], elementsOrdonnes[indexVoisin]] = [
      elementsOrdonnes[indexVoisin],
      elementsOrdonnes[index],
    ];
    await prisma.$transaction(
      elementsOrdonnes.map((element, ordre) =>
        prisma.skill.update({
          where: { id: element.id },
          data: { ordre },
        }),
      ),
    );
    actualiserCompetences();
    return { succes: "L'ordre des compétences a été modifié." };
  } catch (erreur) {
    return { erreur: messageErreur(erreur) };
  }
}
