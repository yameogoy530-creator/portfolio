"use server";

import { del } from "@vercel/blob";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import type { ArticleStatus } from "@/generated/prisma/client";

export type EtatFormulaireArticle = {
  succes?: string;
  erreur?: string;
  erreursChamps?: Record<string, string>;
  articleId?: string;
};

type DonneesArticle = {
  titre: string;
  slug: string;
  extrait: string;
  contenu: string;
  categorie: string | null;
  statut: ArticleStatus;
};

const uuidValide =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const slugValide = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

async function verifierSessionAdmin() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Accès refusé : connectez-vous pour gérer les articles.");
  }
}

function champTexte(formData: FormData, nom: string): string {
  const valeur = formData.get(nom);
  return typeof valeur === "string" ? valeur.trim() : "";
}

function genererSlug(titre: string): string {
  return titre
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function validerArticle(formData: FormData):
  | { donnees: DonneesArticle }
  | { erreursChamps: Record<string, string> } {
  const titre = champTexte(formData, "titre");
  const slugSaisi = champTexte(formData, "slug");
  const slug = (slugSaisi || genererSlug(titre)).toLowerCase();
  const extrait = champTexte(formData, "extrait");
  const contenu = champTexte(formData, "contenu");
  const categorie = champTexte(formData, "categorie");
  const statutBrut = champTexte(formData, "statut");
  const erreursChamps: Record<string, string> = {};

  if (titre.length < 3 || titre.length > 150) {
    erreursChamps.titre = "Le titre doit contenir entre 3 et 150 caractères.";
  }
  if (!slugValide.test(slug) || slug.length > 150) {
    erreursChamps.slug =
      "Le slug doit être en minuscules, sans espaces ni caractères spéciaux.";
  }
  if (extrait.length < 10 || extrait.length > 300) {
    erreursChamps.extrait =
      "L'extrait doit contenir entre 10 et 300 caractères.";
  }
  if (!contenu || contenu.length > 100000) {
    erreursChamps.contenu =
      "Le contenu est obligatoire (100 000 caractères maximum).";
  }
  if (categorie.length > 100) {
    erreursChamps.categorie = "La catégorie ne peut pas dépasser 100 caractères.";
  }
  if (statutBrut !== "DRAFT" && statutBrut !== "PUBLISHED") {
    erreursChamps.statut = "Choisissez un statut valide.";
  }

  if (Object.keys(erreursChamps).length > 0) return { erreursChamps };
  return {
    donnees: {
      titre,
      slug,
      extrait,
      contenu,
      categorie: categorie || null,
      statut: statutBrut as ArticleStatus,
    },
  };
}

async function slugDejaUtilise(slug: string, id?: string): Promise<boolean> {
  const article = await prisma.article.findFirst({
    where: { slug, ...(id ? { id: { not: id } } : {}) },
    select: { id: true },
  });
  return Boolean(article);
}

function revaliderArticles() {
  revalidatePath("/");
  revalidatePath("/articles");
  revalidatePath("/articles/[slug]");
  revalidatePath("/admin/articles");
  revalidatePath("/admin");
}

function messageErreur(erreur: unknown): string {
  if (
    erreur &&
    typeof erreur === "object" &&
    "code" in erreur &&
    erreur.code === "P2002"
  ) {
    return "Ce slug est déjà utilisé. Choisissez-en un autre.";
  }
  if (
    erreur &&
    typeof erreur === "object" &&
    "code" in erreur &&
    erreur.code === "P2025"
  ) {
    return "L'article demandé n'existe plus.";
  }
  return "L'opération a échoué. Vérifiez les informations et réessayez.";
}

export async function creerArticle(
  _etat: EtatFormulaireArticle,
  formData: FormData,
): Promise<EtatFormulaireArticle> {
  await verifierSessionAdmin();
  const resultat = validerArticle(formData);
  if ("erreursChamps" in resultat) return resultat;

  try {
    if (await slugDejaUtilise(resultat.donnees.slug)) {
      return {
        erreursChamps: { slug: "Ce slug est déjà utilisé par un autre article." },
      };
    }
    const publie = resultat.donnees.statut === "PUBLISHED";
    const article = await prisma.article.create({
      data: {
        ...resultat.donnees,
        datePublication: publie ? new Date() : null,
      },
      select: { id: true },
    });
    revaliderArticles();
    return {
      succes: publie ? "L'article a été publié." : "Brouillon enregistré.",
      articleId: article.id,
    };
  } catch (erreur) {
    return { erreur: messageErreur(erreur) };
  }
}

export async function modifierArticle(
  _etat: EtatFormulaireArticle,
  formData: FormData,
): Promise<EtatFormulaireArticle> {
  await verifierSessionAdmin();
  const id = champTexte(formData, "id");
  if (!uuidValide.test(id)) return { erreur: "Identifiant d'article invalide." };

  const resultat = validerArticle(formData);
  if ("erreursChamps" in resultat) return resultat;

  try {
    if (await slugDejaUtilise(resultat.donnees.slug, id)) {
      return {
        erreursChamps: { slug: "Ce slug est déjà utilisé par un autre article." },
      };
    }
    const articleExistant = await prisma.article.findUnique({
      where: { id },
      select: { datePublication: true },
    });
    if (!articleExistant) return { erreur: "L'article demandé n'existe plus." };

    const publie = resultat.donnees.statut === "PUBLISHED";
    await prisma.article.update({
      where: { id },
      data: {
        ...resultat.donnees,
        datePublication: publie
          ? articleExistant.datePublication ?? new Date()
          : articleExistant.datePublication,
      },
    });
    revaliderArticles();
    return {
      succes: publie ? "Modifications enregistrées et article publié." : "Modifications enregistrées.",
      articleId: id,
    };
  } catch (erreur) {
    return { erreur: messageErreur(erreur) };
  }
}

function estBlobPublic(urlValeur: string): boolean {
  try {
    const url = new URL(urlValeur);
    return (
      url.protocol === "https:" &&
      url.hostname.endsWith(".public.blob.vercel-storage.com")
    );
  } catch {
    return false;
  }
}

export async function supprimerArticle(
  _etat: EtatFormulaireArticle,
  formData: FormData,
): Promise<EtatFormulaireArticle> {
  await verifierSessionAdmin();
  const id = champTexte(formData, "id");
  if (!uuidValide.test(id)) return { erreur: "Identifiant d'article invalide." };

  const article = await prisma.article.findUnique({
    where: { id },
    select: { imageCouverture: true },
  });
  if (!article) return { erreur: "L'article demandé n'existe plus." };
  try {
    if (article.imageCouverture && estBlobPublic(article.imageCouverture)) {
      await del(article.imageCouverture);
    }
  } catch {
    return {
      erreur:
        "L'image de couverture n'a pas pu être supprimée. L'article a été conservé.",
    };
  }
  try {
    await prisma.article.delete({ where: { id } });
  } catch (erreur) {
    return { erreur: messageErreur(erreur) };
  }
  revaliderArticles();
  redirect("/admin/articles?resultat=suppression");
}

export async function changerStatutArticle(formData: FormData): Promise<void> {
  await verifierSessionAdmin();
  const id = champTexte(formData, "id");
  const statut = champTexte(formData, "statut");
  if (
    !uuidValide.test(id) ||
    (statut !== "DRAFT" && statut !== "PUBLISHED")
  ) {
    redirect("/admin/articles?resultat=erreur");
  }

  const existant = await prisma.article.findUnique({
    where: { id },
    select: { datePublication: true },
  });
  if (!existant) redirect("/admin/articles?resultat=erreur");
  try {
    await prisma.article.update({
      where: { id },
      data: {
        statut,
        datePublication:
          statut === "PUBLISHED"
            ? existant.datePublication ?? new Date()
            : existant.datePublication,
      },
    });
  } catch {
    redirect("/admin/articles?resultat=erreur");
  }

  revaliderArticles();
  redirect(
    `/admin/articles?resultat=${statut === "PUBLISHED" ? "publication" : "brouillon"}`,
  );
}
