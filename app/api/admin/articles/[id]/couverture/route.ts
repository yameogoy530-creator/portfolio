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

function reponseErreur(erreur: string, status: number) {
  return Response.json({ erreur }, { status });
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

async function reconnaitreImage(fichier: File): Promise<TypeImage | null> {
  if (fichier.size === 0 || fichier.size > tailleMaximale) return null;
  const octets = new Uint8Array(await fichier.slice(0, 12).arrayBuffer());
  if (octets[0] === 0xff && octets[1] === 0xd8 && octets[2] === 0xff) {
    return { extension: "jpg", mime: "image/jpeg" };
  }
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (png.every((octet, index) => octets[index] === octet)) {
    return { extension: "png", mime: "image/png" };
  }
  const webp =
    octets.length >= 12 &&
    octets[0] === 0x52 &&
    octets[1] === 0x49 &&
    octets[2] === 0x46 &&
    octets[3] === 0x46 &&
    octets[8] === 0x57 &&
    octets[9] === 0x45 &&
    octets[10] === 0x42 &&
    octets[11] === 0x50;
  return webp ? { extension: "webp", mime: "image/webp" } : null;
}

function revaliderArticles(slug: string) {
  revalidatePath("/");
  revalidatePath("/articles");
  revalidatePath("/articles/[slug]");
  revalidatePath(`/articles/${slug}`);
  revalidatePath("/admin/articles");
  revalidatePath("/admin");
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return reponseErreur("Connectez-vous pour gérer la couverture.", 401);
  }
  const { id } = await params;
  if (!uuidValide.test(id)) return reponseErreur("Identifiant invalide.", 400);
  if (
    Number(request.headers.get("content-length") ?? 0) >
    tailleMaximale + 64 * 1024
  ) {
    return reponseErreur("L'image doit peser au maximum 4 Mo.", 413);
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return reponseErreur("Le formulaire de couverture est invalide.", 400);
  }
  const fichier = formData.get("fichier");
  const texteAlt =
    typeof formData.get("texteAlt") === "string"
      ? String(formData.get("texteAlt")).trim()
      : "";
  if (!(fichier instanceof File) || fichier.size === 0) {
    return reponseErreur("Choisissez une image de couverture.", 400);
  }
  if (fichier.size > tailleMaximale) {
    return reponseErreur("L'image doit peser au maximum 4 Mo.", 413);
  }
  if (!texteAlt || texteAlt.length > 300) {
    return reponseErreur(
      "Le texte alternatif est obligatoire (300 caractères maximum).",
      400,
    );
  }
  const typeImage = await reconnaitreImage(fichier);
  if (!typeImage) {
    return reponseErreur(
      "Formats acceptés : JPEG, PNG ou WebP, jusqu'à 4 Mo.",
      415,
    );
  }

  const article = await prisma.article.findUnique({
    where: { id },
    select: { slug: true, imageCouverture: true },
  });
  if (!article) return reponseErreur("L'article n'existe plus.", 404);

  let nouvelleUrl: string;
  try {
    const blob = await put(
      `articles/${id}/${randomUUID()}.${typeImage.extension}`,
      fichier,
      {
        access: "public",
        addRandomSuffix: true,
        contentType: typeImage.mime,
      },
    );
    nouvelleUrl = blob.url;
  } catch {
    return reponseErreur(
      "L'envoi vers Vercel Blob a échoué. Vérifiez la configuration du stockage.",
      502,
    );
  }

  try {
    await prisma.article.update({
      where: { id },
      data: { imageCouverture: nouvelleUrl, texteAltImage: texteAlt },
    });
  } catch {
    await del(nouvelleUrl).catch((erreur: unknown) => {
      console.error("Impossible de supprimer la couverture Blob non associée.", erreur);
    });
    return reponseErreur("La couverture envoyée n'a pas pu être enregistrée.", 500);
  }

  let avertissement = "";
  if (article.imageCouverture && estBlobPublic(article.imageCouverture)) {
    try {
      await del(article.imageCouverture);
    } catch {
      avertissement =
        " La nouvelle couverture est enregistrée, mais l'ancienne n'a pas pu être supprimée.";
    }
  }
  revaliderArticles(article.slug);
  return Response.json({
    imageCouverture: nouvelleUrl,
    texteAltImage: texteAlt,
    succes: `Image de couverture enregistrée.${avertissement}`,
  });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return reponseErreur("Connectez-vous pour gérer la couverture.", 401);
  }
  const { id } = await params;
  if (!uuidValide.test(id)) return reponseErreur("Identifiant invalide.", 400);

  let body: { confirmation?: unknown };
  try {
    body = await request.json();
  } catch {
    return reponseErreur("La demande de suppression est invalide.", 400);
  }
  if (body.confirmation !== true) {
    return reponseErreur("Confirmez la suppression de la couverture.", 400);
  }

  const article = await prisma.article.findUnique({
    where: { id },
    select: { slug: true, imageCouverture: true },
  });
  if (!article) return reponseErreur("L'article n'existe plus.", 404);

  try {
    await prisma.article.update({
      where: { id },
      data: { imageCouverture: null, texteAltImage: null },
    });
  } catch {
    return reponseErreur("La couverture n'a pas pu être retirée de l'article.", 500);
  }
  if (article.imageCouverture && estBlobPublic(article.imageCouverture)) {
    try {
      await del(article.imageCouverture);
    } catch {
      return reponseErreur(
        "La couverture a été retirée de l'article, mais sa suppression du stockage a échoué.",
        502,
      );
    }
  }
  revaliderArticles(article.slug);
  return Response.json({ succes: "La couverture a été supprimée." });
}
