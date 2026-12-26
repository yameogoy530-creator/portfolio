"use server";

import { del } from "@vercel/blob";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import type { EtatFormulaireProjet } from "@/lib/projets-admin-types";
import { validerProjet, type ProjetValide } from "@/lib/validation-projet";

const statutProjet = {
  brouillon: "DRAFT",
  publie: "PUBLISHED",
} as const;

function actualiserProjetsPublics() {
  revalidatePath("/", "page");
  revalidatePath("/projets", "page");
  revalidatePath("/projets/[slug]", "page");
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

async function verifierSessionAdmin() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Accès refusé : connectez-vous pour gérer les projets.");
  }
}

function valeurTexte(formData: FormData, nom: string): string {
  const valeur = formData.get(nom);
  return typeof valeur === "string" ? valeur.trim() : "";
}

function erreurEnFrancais(erreur: unknown): string {
  const details =
    erreur && typeof erreur === "object"
      ? (erreur as { code?: unknown; meta?: { target?: unknown } })
      : undefined;
  const code = details?.code;

  if (code === "P2002") {
    const cible = details?.meta?.target;
    if (
      typeof cible === "string"
        ? cible.includes("slug")
        : Array.isArray(cible) && cible.includes("slug")
    ) {
      return "Ce slug existe déjà. Choisissez-en un autre.";
    }
    return "Une catégorie ou une technologie de ce nom existe déjà.";
  }
  if (code === "P2025") {
    return "Le projet demandé n'existe plus.";
  }

  return "L'opération a échoué. Vérifiez les informations et réessayez.";
}

async function obtenirCategorieId(donnees: ProjetValide): Promise<string> {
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

async function obtenirTechnologiesIds(noms: string[]): Promise<string[]> {
  const technologies = await Promise.all(
    noms.map((nom) =>
      prisma.technology.upsert({
        where: { nom },
        create: { nom },
        update: {},
        select: { id: true },
      }),
    ),
  );
  return technologies.map(({ id }) => id);
}

async function verifierSlugUnique(slug: string, id?: string): Promise<boolean> {
  const projetExistant = await prisma.project.findFirst({
    where: {
      slug,
      ...(id ? { id: { not: id } } : {}),
    },
    select: { id: true },
  });
  return !projetExistant;
}

export async function creerProjet(
  _etatPrecedent: EtatFormulaireProjet,
  formData: FormData,
): Promise<EtatFormulaireProjet> {
  await verifierSessionAdmin();
  const resultat = validerProjet(formData);
  if ("erreursChamps" in resultat) {
    return { erreursChamps: resultat.erreursChamps };
  }

  try {
    const donnees = resultat.donnees;
    if (!(await verifierSlugUnique(donnees.slug))) {
      return {
        erreursChamps: { slug: "Ce slug est déjà utilisé par un autre projet." },
      };
    }

    const [categorieId, technologieIds] = await Promise.all([
      obtenirCategorieId(donnees),
      obtenirTechnologiesIds(donnees.technologies),
    ]);

    const projet = await prisma.project.create({
      data: {
        titre: donnees.titre,
        slug: donnees.slug,
        descriptionCourte: donnees.descriptionCourte,
        descriptionDetaillee: donnees.descriptionDetaillee,
        categorieId,
        imagePrincipale: "",
        lienGithub: donnees.lienGithub,
        lienDemo: donnees.lienDemo,
        dateRealisation: donnees.dateRealisation,
        ordre: donnees.ordre,
        statut: donnees.statut,
        technologies: {
          createMany: {
            data: technologieIds.map((technologieId) => ({ technologieId })),
          },
        },
      },
      select: { id: true },
    });
    revalidatePath("/admin/projets");
    revalidatePath("/admin");
    actualiserProjetsPublics();

    return {
      succes:
        donnees.statut === statutProjet.publie
          ? "Projet publié."
          : "Projet enregistré en brouillon.",
      projetId: projet.id,
    };
  } catch (erreur) {
    return { erreur: erreurEnFrancais(erreur) };
  }
}

export async function modifierProjet(
  _etatPrecedent: EtatFormulaireProjet,
  formData: FormData,
): Promise<EtatFormulaireProjet> {
  await verifierSessionAdmin();
  const id = valeurTexte(formData, "id");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    return { erreur: "Identifiant de projet invalide." };
  }

  const resultat = validerProjet(formData);
  if ("erreursChamps" in resultat) {
    return { erreursChamps: resultat.erreursChamps };
  }

  try {
    const donnees = resultat.donnees;
    if (!(await verifierSlugUnique(donnees.slug, id))) {
      return {
        erreursChamps: { slug: "Ce slug est déjà utilisé par un autre projet." },
      };
    }

    const [categorieId, technologieIds] = await Promise.all([
      obtenirCategorieId(donnees),
      obtenirTechnologiesIds(donnees.technologies),
    ]);

    await prisma.project.update({
      where: { id },
      data: {
        titre: donnees.titre,
        slug: donnees.slug,
        descriptionCourte: donnees.descriptionCourte,
        descriptionDetaillee: donnees.descriptionDetaillee,
        categorieId,
        lienGithub: donnees.lienGithub,
        lienDemo: donnees.lienDemo,
        dateRealisation: donnees.dateRealisation,
        ordre: donnees.ordre,
        statut: donnees.statut,
        technologies: {
          deleteMany: {},
          createMany: {
            data: technologieIds.map((technologieId) => ({ technologieId })),
          },
        },
      },
    });
    revalidatePath("/admin/projets");
    revalidatePath("/admin");
    actualiserProjetsPublics();

    return {
      succes:
        donnees.statut === statutProjet.publie
          ? "Projet modifié et publié."
          : "Modifications enregistrées en brouillon.",
    };
  } catch (erreur) {
    return { erreur: erreurEnFrancais(erreur) };
  }
}

export async function supprimerProjet(
  _etatPrecedent: EtatFormulaireProjet,
  formData: FormData,
): Promise<EtatFormulaireProjet> {
  await verifierSessionAdmin();
  const id = valeurTexte(formData, "id");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    return { erreur: "Identifiant de projet invalide." };
  }

  try {
    const projet = await prisma.project.findUnique({
      where: { id },
      select: {
        imagePrincipale: true,
        images: { select: { url: true } },
      },
    });
    if (!projet) {
      return { erreur: "Le projet demandé n'existe plus." };
    }

    const urlsImages = [
      projet.imagePrincipale,
      ...projet.images.map((image) => image.url),
    ];
    const urlsBlob = Array.from(new Set(urlsImages.filter(estBlobPublic)));
    if (urlsBlob.length > 0) {
      await del(urlsBlob);
    }

    await prisma.project.delete({ where: { id } });
  } catch (erreur) {
    return { erreur: erreurEnFrancais(erreur) };
  }

  revalidatePath("/admin/projets");
  revalidatePath("/admin");
  actualiserProjetsPublics();
  redirect("/admin/projets?resultat=suppression");
}

export async function changerStatutProjet(formData: FormData): Promise<void> {
  await verifierSessionAdmin();
  const id = valeurTexte(formData, "id");
  const statut = valeurTexte(formData, "statut");

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id) ||
    (statut !== statutProjet.brouillon && statut !== statutProjet.publie)
  ) {
    redirect("/admin/projets?resultat=erreur");
  }

  try {
    await prisma.project.update({ where: { id }, data: { statut } });
  } catch {
    redirect("/admin/projets?resultat=erreur");
  }

  revalidatePath("/admin/projets");
  revalidatePath("/admin");
  actualiserProjetsPublics();
  redirect(
    `/admin/projets?resultat=${statut === statutProjet.publie ? "publication" : "brouillon"}`,
  );
}
