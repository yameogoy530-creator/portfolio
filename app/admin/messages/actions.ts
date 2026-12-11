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
    throw new Error("Accès refusé : connectez-vous pour gérer les messages.");
  }
}

function obtenirId(formData: FormData): string {
  const valeur = formData.get("id");
  return typeof valeur === "string" ? valeur.trim() : "";
}

function actualiserBoiteMessages(id?: string) {
  revalidatePath("/admin/messages");
  if (id) revalidatePath(`/admin/messages/${id}`);
  revalidatePath("/admin");
}

export async function modifierEtatMessage(formData: FormData): Promise<void> {
  await verifierSessionAdmin();
  const id = obtenirId(formData);
  const luBrut = formData.get("lu");
  if (
    !uuidValide.test(id) ||
    (luBrut !== "true" && luBrut !== "false")
  ) {
    throw new Error("Informations de modification du message invalides.");
  }

  await prisma.message.update({
    where: { id },
    data: { lu: luBrut === "true" },
  });
  actualiserBoiteMessages(id);
}

export async function supprimerMessage(formData: FormData): Promise<void> {
  await verifierSessionAdmin();
  const id = obtenirId(formData);
  if (!uuidValide.test(id)) {
    throw new Error("Identifiant de message invalide.");
  }

  await prisma.message.delete({ where: { id } });
  actualiserBoiteMessages();
  redirect("/admin/messages?resultat=suppression");
}
