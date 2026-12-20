import "dotenv/config";
import bcrypt from "bcryptjs";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { prisma } from "../lib/prisma";

class ErreurSaisie extends Error {}

async function demanderMotDePasseMasque(): Promise<string> {
  if (!stdin.isTTY || !stdout.isTTY) {
    throw new ErreurSaisie(
      "La saisie du mot de passe exige un terminal interactif.",
    );
  }

  stdout.write("Nouveau mot de passe (12 caractères minimum) : ");
  stdin.setRawMode(true);
  stdin.setEncoding("utf8");
  stdin.resume();

  return new Promise((resolve, reject) => {
    let motDePasse = "";
    let modeBrutActif = true;

    function nettoyer() {
      if (!modeBrutActif) return;
      stdin.setRawMode(false);
      stdin.pause();
      stdin.removeListener("data", traiterSaisie);
      modeBrutActif = false;
      stdout.write("\n");
    }

    function traiterSaisie(fragment: string) {
      if (fragment === "\u0003") {
        nettoyer();
        reject(new ErreurSaisie("Saisie annulée."));
        return;
      }

      if (fragment === "\r" || fragment === "\n") {
        nettoyer();
        resolve(motDePasse);
        return;
      }

      if (fragment === "\u007f" || fragment === "\b") {
        motDePasse = Array.from(motDePasse).slice(0, -1).join("");
        stdout.write("\b \b");
        return;
      }

      if (!/[\u0000-\u001f\u007f]/.test(fragment)) {
        motDePasse += fragment;
        stdout.write("*".repeat(Array.from(fragment).length));
      }
    }

    stdin.on("data", traiterSaisie);
  });
}

async function reinitialiserMotDePasse() {
  try {
    const saisie = createInterface({ input: stdin, output: stdout });
    const email = (await saisie.question("Adresse e-mail du compte : "))
      .trim()
      .toLowerCase();
    saisie.close();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new ErreurSaisie("Veuillez saisir une adresse e-mail valide.");
    }

    const motDePasse = await demanderMotDePasseMasque();
    if (motDePasse.length < 12) {
      throw new ErreurSaisie(
        "Le mot de passe doit contenir au moins 12 caractères.",
      );
    }
    if (Buffer.byteLength(motDePasse, "utf8") > 72) {
      throw new ErreurSaisie("Le mot de passe ne peut pas dépasser 72 octets.");
    }

    const compte = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    if (!compte) {
      throw new ErreurSaisie("Aucun compte ne correspond à cette adresse.");
    }

    const motDePasseHache = await bcrypt.hash(motDePasse, 12);
    await prisma.user.update({
      where: { id: compte.id },
      data: { motDePasseHache },
    });

    stdout.write("Mot de passe administrateur réinitialisé.\n");
  } finally {
    await prisma.$disconnect();
  }
}

reinitialiserMotDePasse().catch((erreur: unknown) => {
  if (erreur instanceof ErreurSaisie) {
    console.error(erreur.message);
  } else {
    const code =
      erreur && typeof erreur === "object" && "code" in erreur
        ? String(erreur.code)
        : "INCONNU";
    console.error(`Erreur ${code} : la réinitialisation a échoué.`);
  }
  process.exitCode = 1;
});
