"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const uuidValide =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function verifierSessionAdmin() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Accès refusé : connectez-vous pour gérer les liens.");
  }
}

function champTexte(formData: FormData, champ: string): string {
  const valeur = formData.get(champ);
  return typeof valeur === "string" ? valeur.trim() : "";
}

function validerLien(formData: FormData) {
  const plateforme = champTexte(formData, "plateforme");
  const libelle = champTexte(formData, "libelle");
  const url = champTexte(formData, "url");
  const erreursChamps: Record<string, string> = {};

  if (!plateforme || plateforme.length > 60) {
    erreursChamps.plateforme =
      "La plateforme est obligatoire (60 caractères maximum).";
  }
  if (!libelle || libelle.length > 80) {
    erreursChamps.libelle =
      "Le libellé est obligatoire (80 caractères maximum).";
  }
  if (url.length > 500) {
    erreursChamps.url = "L'adresse ne peut pas dépasser 500 caractères.";
  } else {
    try {
      const adresse = new URL(url);
      if (
        adresse.protocol !== "http:" &&
        adresse.protocol !== "https:" &&
        adresse.protocol !== "mailto:"
      ) {
        erreursChamps.url = "Utilisez une adresse http, https ou mailto.";
      }
      if (
        adresse.protocol === "mailto:" &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adresse.pathname)
      ) {
        erreursChamps.url = "Saisissez une adresse e-mail valide après mailto:.";
      }
    } catch {
      erreursChamps.url = "Saisissez une adresse http, https ou mailto valide.";
    }
  }

  return Object.keys(erreursChamps).length
    ? { erreursChamps }
    : { donnees: { plateforme, libelle, url } };
}

function actualiserLiens() {
  revalidatePath("/admin/liens");
  revalidatePath("/");
  revalidatePath("/contact");
}

export type EtatLien = {
  succes?: string;
  erreur?: string;
  erreursChamps?: Record<string, string>;
};

export async function creerLien(
  _etat: EtatLien,
  formData: FormData,
): Promise<EtatLien> {
  await verifierSessionAdmin();
  const resultat = validerLien(formData);
  if ("erreursChamps" in resultat) return resultat;

  try {
    const dernier = await prisma.socialLink.findFirst({
      orderBy: { ordre: "desc" },
      select: { ordre: true },
    });
    await prisma.socialLink.create({
      data: { ...resultat.donnees, ordre: (dernier?.ordre ?? -1) + 1 },
    });
    actualiserLiens();
    return { succes: "Le lien a été ajouté." };
  } catch {
    return { erreur: "L'ajout a échoué. Vérifiez les informations." };
  }
}

export async function modifierLien(
  _etat: EtatLien,
  formData: FormData,
): Promise<EtatLien> {
  await verifierSessionAdmin();
  const id = champTexte(formData, "id");
  if (!uuidValide.test(id)) return { erreur: "Identifiant de lien invalide." };
  const resultat = validerLien(formData);
  if ("erreursChamps" in resultat) return resultat;

  try {
    await prisma.socialLink.update({
      where: { id },
      data: resultat.donnees,
    });
    actualiserLiens();
    return { succes: "Le lien a été modifié." };
  } catch {
    return { erreur: "La modification a échoué. Vérifiez les informations." };
  }
}

export async function supprimerLien(formData: FormData): Promise<void> {
  await verifierSessionAdmin();
  const id = champTexte(formData, "id");
  if (!uuidValide.test(id)) {
    redirect("/admin/liens?resultat=erreur");
  }

  try {
    await prisma.socialLink.delete({ where: { id } });
  } catch {
    redirect("/admin/liens?resultat=erreur");
  }
  actualiserLiens();
  redirect("/admin/liens?resultat=suppression");
}

export async function basculerVisibiliteLien(
  formData: FormData,
): Promise<void> {
  await verifierSessionAdmin();
  const id = champTexte(formData, "id");
  const visible = formData.get("visible");
  if (!uuidValide.test(id) || (visible !== "true" && visible !== "false")) {
    redirect("/admin/liens?resultat=erreur");
  }
  try {
    await prisma.socialLink.update({
      where: { id },
      data: { visible: visible === "true" },
    });
  } catch {
    redirect("/admin/liens?resultat=erreur");
  }
  actualiserLiens();
  redirect(`/admin/liens?resultat=${visible === "true" ? "affichage" : "masquage"}`);
}

export async function reordonnerLien(formData: FormData): Promise<void> {
  await verifierSessionAdmin();
  const id = champTexte(formData, "id");
  const direction = formData.get("direction");
  if (!uuidValide.test(id) || (direction !== "monter" && direction !== "descendre")) {
    redirect("/admin/liens?resultat=erreur");
  }

  const liens = await prisma.socialLink.findMany({
    orderBy: [{ ordre: "asc" }, { createdAt: "asc" }, { id: "asc" }],
    select: { id: true },
  });
  const index = liens.findIndex((lien) => lien.id === id);
  const voisin = direction === "monter" ? index - 1 : index + 1;
  if (index < 0 || voisin < 0 || voisin >= liens.length) {
    redirect("/admin/liens");
  }
  const reorganises = [...liens];
  [reorganises[index], reorganises[voisin]] = [
    reorganises[voisin],
    reorganises[index],
  ];
  await prisma.$transaction(
    reorganises.map((lien, ordre) =>
      prisma.socialLink.update({ where: { id: lien.id }, data: { ordre } }),
    ),
  );
  actualiserLiens();
  redirect("/admin/liens?resultat=ordre");
}
