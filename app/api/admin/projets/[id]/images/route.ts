import { del, put } from "@vercel/blob";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const tailleMaximale = 4 * 1024 * 1024;
const uuidValide =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type TypeImage = {
  extension: "jpg" | "png" | "webp";
  mime: "image/jpeg" | "image/png" | "image/webp";
};

function revaliderPagesPubliques() {
  revalidatePath("/", "page");
  revalidatePath("/projets", "page");
  revalidatePath("/projets/[slug]", "page");
}

function reponseErreur(message: string, statut: number) {
  return Response.json({ erreur: message }, { status: statut });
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

async function verifierSession() {
  const session = await auth();
  return Boolean(session?.user);
}

async function reconnaitreImage(fichier: File): Promise<TypeImage | null> {
  if (fichier.size === 0 || fichier.size > tailleMaximale) {
    return null;
  }

  const octets = new Uint8Array(
    await fichier.slice(0, 12).arrayBuffer(),
  );
  const jpeg =
    octets.length >= 3 &&
    octets[0] === 0xff &&
    octets[1] === 0xd8 &&
    octets[2] === 0xff;
  if (jpeg) {
    return { extension: "jpg", mime: "image/jpeg" };
  }

  const signaturePng = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (
    signaturePng.every((octet, index) => octets[index] === octet)
  ) {
    return { extension: "png", mime: "image/png" };
  }

  const signatureWebp =
    octets.length >= 12 &&
    octets[0] === 0x52 &&
    octets[1] === 0x49 &&
    octets[2] === 0x46 &&
    octets[3] === 0x46 &&
    octets[8] === 0x57 &&
    octets[9] === 0x45 &&
    octets[10] === 0x42 &&
    octets[11] === 0x50;
  return signatureWebp ? { extension: "webp", mime: "image/webp" } : null;
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await verifierSession())) {
    return reponseErreur("Vous devez être connecté pour gérer les images.", 401);
  }

  const { id } = await params;
  if (!uuidValide.test(id)) {
    return reponseErreur("Identifiant de projet invalide.", 400);
  }

  const tailleAnnoncee = Number(request.headers.get("content-length") ?? 0);
  if (tailleAnnoncee > tailleMaximale + 64 * 1024) {
    return reponseErreur("Chaque image doit peser au maximum 4 Mo.", 413);
  }

  const projet = await prisma.project.findUnique({
    where: { id },
    select: {
      imagePrincipale: true,
      images: {
        select: { id: true, url: true, ordre: true },
      },
    },
  });
  if (!projet) {
    return reponseErreur("Le projet demandé n'existe pas.", 404);
  }

  let donnees: FormData;
  try {
    donnees = await request.formData();
  } catch {
    return reponseErreur("Le formulaire d'image est invalide.", 400);
  }

  const fichier = donnees.get("fichier");
  const role = donnees.get("role");
  const texteAlt =
    typeof donnees.get("texteAlt") === "string"
      ? String(donnees.get("texteAlt")).trim()
      : "";

  if (!(fichier instanceof File)) {
    return reponseErreur("Sélectionnez une image à envoyer.", 400);
  }
  if (fichier.size > tailleMaximale) {
    return reponseErreur("Chaque image doit peser au maximum 4 Mo.", 413);
  }
  if (texteAlt.length < 1 || texteAlt.length > 300) {
    return reponseErreur(
      "Le texte alternatif est obligatoire et limité à 300 caractères.",
      400,
    );
  }
  if (role !== "principale" && role !== "capture") {
    return reponseErreur("Le type d'image demandé est invalide.", 400);
  }

  const typeImage = await reconnaitreImage(fichier);
  if (!typeImage) {
    return reponseErreur(
      "Format non accepté. Utilisez une image JPEG, PNG ou WebP de 4 Mo maximum.",
      415,
    );
  }

  const nomAleatoire = `${randomUUID()}.${typeImage.extension}`;
  let urlNouvelleImage: string;
  try {
    const blob = await put(`projets/${id}/${nomAleatoire}`, fichier, {
      access: "public",
      addRandomSuffix: true,
      contentType: typeImage.mime,
    });
    urlNouvelleImage = blob.url;
  } catch {
    return reponseErreur(
      "L'envoi vers le stockage d'images a échoué. Vérifiez la configuration Vercel Blob.",
      502,
    );
  }

  let enregistreEnBase = false;
  let imageEnregistree:
    | { id: string; url: string; texteAlt: string | null; ordre: number }
    | undefined;
  try {
    if (role === "principale") {
      const ancienneImage = projet.images.find(
        (image) => image.url === projet.imagePrincipale,
      );
      const ordreImage =
        ancienneImage?.ordre ??
        Math.max(0, ...projet.images.map((image) => image.ordre)) + 1;

      const projetModifie = await prisma.project.update({
        where: { id },
        data: {
          imagePrincipale: urlNouvelleImage,
          images: {
            deleteMany: {
              url: projet.imagePrincipale,
            },
            create: {
              url: urlNouvelleImage,
              texteAlt,
              ordre: ordreImage,
            },
          },
        },
        include: {
          images: {
            where: { url: urlNouvelleImage },
            select: { id: true, url: true, texteAlt: true, ordre: true },
          },
        },
      });
      imageEnregistree = projetModifie.images[0];
    } else {
      const ordre =
        Math.max(0, ...projet.images.map((image) => image.ordre)) + 1;
      imageEnregistree = await prisma.projectImage.create({
        data: {
          projetId: id,
          url: urlNouvelleImage,
          texteAlt,
          ordre,
        },
        select: { id: true, url: true, texteAlt: true, ordre: true },
      });
    }
    enregistreEnBase = true;
  } catch {
    if (!enregistreEnBase) {
      await del(urlNouvelleImage).catch((erreur: unknown) => {
        console.error("Impossible de supprimer l'image Blob non associée.", erreur);
      });
    }
    return reponseErreur(
      "L'image a été envoyée, mais son enregistrement dans le projet a échoué.",
      500,
    );
  }

  let nettoyageAvertissement = "";
  if (
    role === "principale" &&
    projet.imagePrincipale &&
    projet.imagePrincipale !== urlNouvelleImage &&
    estBlobPublic(projet.imagePrincipale)
  ) {
    try {
      await del(projet.imagePrincipale);
    } catch {
      nettoyageAvertissement =
        " La suppression de l'ancienne image du stockage a échoué.";
    }
  }

  revaliderPagesPubliques();
  return Response.json({
    succes: `Image enregistrée.${nettoyageAvertissement}`,
    image: imageEnregistree,
  });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await verifierSession())) {
    return reponseErreur("Vous devez être connecté pour gérer les images.", 401);
  }

  const { id } = await params;
  if (!uuidValide.test(id)) {
    return reponseErreur("Identifiant de projet invalide.", 400);
  }

  let imageId: unknown;
  try {
    imageId = (await request.json()).imageId;
  } catch {
    return reponseErreur("La demande de suppression est invalide.", 400);
  }
  if (
    typeof imageId !== "string" ||
    !uuidValide.test(imageId)
  ) {
    return reponseErreur("Identifiant d'image invalide.", 400);
  }

  const [projet, image] = await Promise.all([
    prisma.project.findUnique({
      where: { id },
      select: { imagePrincipale: true },
    }),
    prisma.projectImage.findFirst({
      where: { id: imageId, projetId: id },
      select: { id: true, url: true },
    }),
  ]);
  if (!projet || !image) {
    return reponseErreur("L'image demandée est introuvable.", 404);
  }

  try {
    if (estBlobPublic(image.url)) {
      await del(image.url);
    }

    if (projet.imagePrincipale === image.url) {
      await prisma.project.update({
        where: { id },
        data: {
          imagePrincipale: "",
          images: { delete: { id: image.id } },
        },
      });
    } else {
      await prisma.projectImage.delete({ where: { id: image.id } });
    }
  } catch {
    return reponseErreur(
      "La suppression de l'image a échoué. Réessayez.",
      500,
    );
  }

  revaliderPagesPubliques();
  return Response.json({
    succes: "Image supprimée.",
    imageId: image.id,
    url: image.url,
  });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await verifierSession())) {
    return reponseErreur("Vous devez être connecté pour gérer les images.", 401);
  }

  const { id } = await params;
  if (!uuidValide.test(id)) {
    return reponseErreur("Identifiant de projet invalide.", 400);
  }

  let corps: { imageIds?: unknown; imageId?: unknown; texteAlt?: unknown };
  try {
    corps = await request.json();
  } catch {
    return reponseErreur("La demande de modification est invalide.", 400);
  }

  if (
    typeof corps.imageId === "string" &&
    typeof corps.texteAlt === "string"
  ) {
    if (!uuidValide.test(corps.imageId)) {
      return reponseErreur("Identifiant d'image invalide.", 400);
    }
    const texteAlt = corps.texteAlt.trim();
    if (texteAlt.length < 1 || texteAlt.length > 300) {
      return reponseErreur(
        "Le texte alternatif est obligatoire et limité à 300 caractères.",
        400,
      );
    }
    const image = await prisma.projectImage.findFirst({
      where: { id: corps.imageId, projetId: id },
      select: { id: true },
    });
    if (!image) {
      return reponseErreur("L'image demandée est introuvable.", 404);
    }
    await prisma.projectImage.update({
      where: { id: image.id },
      data: { texteAlt },
    });
    revaliderPagesPubliques();
    return Response.json({
      succes: "Texte alternatif enregistré.",
      imageId: image.id,
      texteAlt,
    });
  } else if (
    Array.isArray(corps.imageIds) &&
    corps.imageIds.every(
      (imageId): imageId is string =>
        typeof imageId === "string" && uuidValide.test(imageId),
    )
  ) {
    const projet = await prisma.project.findUnique({
      where: { id },
      select: { imagePrincipale: true },
    });
    if (!projet) {
      return reponseErreur("Le projet demandé n'existe pas.", 404);
    }
    const images = await prisma.projectImage.findMany({
      where: {
        projetId: id,
        url: { not: projet.imagePrincipale },
      },
      select: { id: true },
    });
    const idsExistants = new Set(images.map((image) => image.id));
    if (
      corps.imageIds.length !== images.length ||
      new Set(corps.imageIds).size !== corps.imageIds.length ||
      corps.imageIds.some((imageId) => !idsExistants.has(imageId))
    ) {
      return reponseErreur("La liste des images à trier est invalide.", 400);
    }

    await Promise.all(
      corps.imageIds.map((imageId, index) =>
        prisma.projectImage.updateMany({
          where: { id: imageId, projetId: id },
          data: { ordre: index + 1 },
        }),
      ),
    );
    revaliderPagesPubliques();
    return Response.json({
      succes: "Ordre des captures mis à jour.",
      imageIds: corps.imageIds,
    });
  } else {
    return reponseErreur("La demande de modification est invalide.", 400);
  }

  return Response.json({ succes: "Modifications des images enregistrées." });
}
