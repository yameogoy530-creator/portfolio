"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { profileId } from "@/lib/profile-constants";

const emailValide = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type EtatProfil = {
  succes?: string;
  erreur?: string;
  erreursChamps?: Record<string, string>;
};

async function verifierSessionAdmin() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Accès refusé : connectez-vous pour modifier le profil.");
  }
}

function champTexte(formData: FormData, nom: string): string {
  const valeur = formData.get(nom);
  return typeof valeur === "string" ? valeur.trim() : "";
}

function revaliderProfil() {
  revalidatePath("/");
  revalidatePath("/a-propos");
  revalidatePath("/contact");
  revalidatePath("/admin/profil");
}

export async function enregistrerProfil(
  _etatPrecedent: EtatProfil,
  formData: FormData,
): Promise<EtatProfil> {
  await verifierSessionAdmin();
  const nom = champTexte(formData, "nom");
  const accroche = champTexte(formData, "accroche");
  const presentationCourte = champTexte(formData, "presentationCourte");
  const texteAPropos = champTexte(formData, "texteAPropos");
  const emailPublic = champTexte(formData, "emailPublic");
  const erreursChamps: Record<string, string> = {};

  if (nom.length > 100) erreursChamps.nom = "100 caractères maximum.";
  if (accroche.length > 160) erreursChamps.accroche = "160 caractères maximum.";
  if (presentationCourte.length > 500) {
    erreursChamps.presentationCourte = "500 caractères maximum.";
  }
  if (texteAPropos.length > 10000) {
    erreursChamps.texteAPropos = "10 000 caractères maximum.";
  }
  if (emailPublic && (emailPublic.length > 254 || !emailValide.test(emailPublic))) {
    erreursChamps.emailPublic = "Saisissez une adresse e-mail valide.";
  }
  if (Object.keys(erreursChamps).length > 0) return { erreursChamps };

  try {
    await prisma.profile.upsert({
      where: { id: profileId },
      create: {
        id: profileId,
        nom: nom || null,
        accroche: accroche || null,
        presentationCourte: presentationCourte || null,
        texteAPropos: texteAPropos || null,
        emailPublic: emailPublic || null,
      },
      update: {
        nom: nom || null,
        accroche: accroche || null,
        presentationCourte: presentationCourte || null,
        texteAPropos: texteAPropos || null,
        emailPublic: emailPublic || null,
      },
    });
    revaliderProfil();
    return { succes: "Le profil a été enregistré." };
  } catch {
    return { erreur: "L'enregistrement a échoué. Veuillez réessayer." };
  }
}

