import { del, put } from "@vercel/blob";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { profileId } from "@/lib/profile-constants";

const tailleMaximale = 4 * 1024 * 1024;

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
  const signaturePng = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (signaturePng.every((octet, index) => octets[index] === octet)) {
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

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return reponseErreur("Connectez-vous pour modifier la photo.", 401);
  }
  if (Number(request.headers.get("content-length") ?? 0) > tailleMaximale + 64 * 1024) {
    return reponseErreur("La photo doit peser au maximum 4 Mo.", 413);
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return reponseErreur("Le formulaire de photo est invalide.", 400);
  }
  const fichier = formData.get("fichier");
  const texteAlt =
    typeof formData.get("texteAlt") === "string"
      ? String(formData.get("texteAlt")).trim()
      : "";
  if (!(fichier instanceof File) || fichier.size === 0) {
    return reponseErreur("Choisissez une photo à envoyer.", 400);
  }
  if (fichier.size > tailleMaximale) {
    return reponseErreur("La photo doit peser au maximum 4 Mo.", 413);
  }
  if (texteAlt.length < 1 || texteAlt.length > 300) {
    return reponseErreur(
      "Le texte alternatif est obligatoire (300 caractères maximum).",
      400,
    );
  }

  const typeImage = await reconnaitreImage(fichier);
  if (!typeImage) {
    return reponseErreur(
      "Format non accepté. Utilisez une image JPEG, PNG ou WebP de 4 Mo maximum.",
      415,
    );
  }

  let profil = await prisma.profile.findUnique({
    where: { id: profileId },
    select: { photo: true },
  });
  if (!profil) {
    profil = await prisma.profile.create({
      data: { id: profileId },
      select: { photo: true },
    });
  }

  const ancienUrl = profil.photo;
  let nouvelleUrl: string;
  try {
    const blob = await put(
      `profil/${randomUUID()}.${typeImage.extension}`,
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
    await prisma.profile.update({
      where: { id: profileId },
      data: { photo: nouvelleUrl, photoAlt: texteAlt },
    });
  } catch {
    await del(nouvelleUrl).catch((erreur: unknown) => {
      console.error("Impossible de supprimer la photo Blob non associée.", erreur);
    });
    return reponseErreur("La photo envoyée n'a pas pu être enregistrée.", 500);
  }

  let avertissement = "";
  if (ancienUrl && estBlobPublic(ancienUrl)) {
    try {
      await del(ancienUrl);
    } catch {
      avertissement =
        " La nouvelle photo est enregistrée, mais l'ancienne n'a pas pu être supprimée du stockage.";
    }
  }

  revalidatePath("/");
  revalidatePath("/a-propos");
  revalidatePath("/admin/profil");
  return Response.json({
    photo: nouvelleUrl,
    texteAlt,
    succes: `La photo du profil a été enregistrée.${avertissement}`,
  });
}
