"use server";

import { createHash } from "node:crypto";
import { isIP } from "node:net";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";

export type EtatEnvoiMessage = {
  succes?: string;
  erreur?: string;
  erreursChamps?: {
    nom?: string;
    email?: string;
    message?: string;
  };
};

const adresseEmailValide = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const limiteParHeure = 3;
const heureEnMillisecondes = 60 * 60 * 1000;

function texteFormulaire(formData: FormData, champ: string): string {
  const valeur = formData.get(champ);
  return typeof valeur === "string" ? valeur.trim() : "";
}

function validerMessage(formData: FormData) {
  const nom = texteFormulaire(formData, "nom");
  const email = texteFormulaire(formData, "email");
  const message = texteFormulaire(formData, "message");
  const erreursChamps: NonNullable<EtatEnvoiMessage["erreursChamps"]> = {};

  if (nom.length < 2 || nom.length > 100) {
    erreursChamps.nom = "Le nom doit contenir entre 2 et 100 caractères.";
  }
  if (
    email.length > 254 ||
    !adresseEmailValide.test(email)
  ) {
    erreursChamps.email = "Veuillez saisir une adresse e-mail valide.";
  }
  if (message.length < 10 || message.length > 2000) {
    erreursChamps.message =
      "Le message doit contenir entre 10 et 2 000 caractères.";
  }

  return Object.keys(erreursChamps).length > 0
    ? { erreursChamps }
    : { donnees: { nom, email, message } };
}

function empreinteDepuisAdresse(adresseIp: string): string | null {
  const sel =
    process.env.CONTACT_RATE_LIMIT_SALT ?? process.env.AUTH_SECRET;
  if (!sel) return null;

  return createHash("sha256")
    .update(`${sel}:${adresseIp}`)
    .digest("hex");
}

export async function envoyerMessage(
  _etatPrecedent: EtatEnvoiMessage,
  formData: FormData,
): Promise<EtatEnvoiMessage> {
  if (texteFormulaire(formData, "site-web")) {
    return { succes: "Votre message a bien été envoyé." };
  }

  const resultat = validerMessage(formData);
  if ("erreursChamps" in resultat) {
    return { erreursChamps: resultat.erreursChamps };
  }

  try {
    const entetes = await headers();
    const adresseIp = entetes
      .get("x-forwarded-for")
      ?.split(",")[0]
      ?.trim();
    if (!adresseIp || isIP(adresseIp) === 0) {
      return { erreur: "Une erreur est survenue. Veuillez réessayer." };
    }

    const empreinteVisiteur = empreinteDepuisAdresse(adresseIp);
    if (!empreinteVisiteur) {
      return { erreur: "Une erreur est survenue. Veuillez réessayer." };
    }

    const maintenant = new Date();
    const dateLimite = new Date(maintenant.getTime() - heureEnMillisecondes);
    const envoiAccepte = await prisma.$transaction(
      async (transaction) => {
        await transaction.$executeRaw`
          SELECT pg_advisory_xact_lock(hashtextextended(${empreinteVisiteur}, 0))
        `;

        const nombreRecent = await transaction.message.count({
          where: {
            empreinteVisiteur,
            date: { gte: dateLimite },
          },
        });
        if (nombreRecent >= limiteParHeure) return false;

        await transaction.message.create({
          data: {
            nom: resultat.donnees.nom,
            email: resultat.donnees.email,
            message: resultat.donnees.message,
            empreinteVisiteur,
          },
        });
        return true;
      },
      { maxWait: 20000, timeout: 30000 },
    );

    if (!envoiAccepte) {
      return {
        erreur: "Vous avez envoyé trop de messages. Réessayez plus tard.",
      };
    }

    return { succes: "Votre message a bien été envoyé." };
  } catch {
    return { erreur: "Une erreur est survenue. Veuillez réessayer." };
  }
}
