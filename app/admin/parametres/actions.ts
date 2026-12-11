"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export type EtatParametres = {
  succes?: string;
  erreur?: string;
  erreursChamps?: Record<string, string>;
};

async function verifierSessionAdmin() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Accès refusé : connectez-vous pour modifier les paramètres.");
  }
}

function lireChamp(formData: FormData, nom: string): string {
  const valeur = formData.get(nom);
  return typeof valeur === "string" ? valeur.trim() : "";
}

export async function enregistrerParametres(
  _etat: EtatParametres,
  formData: FormData,
): Promise<EtatParametres> {
  await verifierSessionAdmin();
  const titreSite = lireChamp(formData, "titreSite");
  const description = lireChamp(formData, "description");
  const erreursChamps: Record<string, string> = {};

  if (!titreSite || titreSite.length > 100) {
    erreursChamps.titreSite = "Le titre est obligatoire (100 caractères maximum).";
  }
  if (!description || description.length > 300) {
    erreursChamps.description =
      "La description est obligatoire (300 caractères maximum).";
  }
  if (Object.keys(erreursChamps).length) return { erreursChamps };

  try {
    await prisma.settings.upsert({
      where: { id: "principal" },
      create: { id: "principal", titreSite, description },
      update: { titreSite, description },
    });
    revalidatePath("/");
    revalidatePath("/admin/parametres");
    return { succes: "Les paramètres du site ont été enregistrés." };
  } catch {
    return { erreur: "L'enregistrement a échoué. Veuillez réessayer." };
  }
}
