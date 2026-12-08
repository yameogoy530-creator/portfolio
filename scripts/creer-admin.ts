import "dotenv/config";
import bcrypt from "bcryptjs";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { setTimeout as attendre } from "node:timers/promises";

const codesErreurConnexion = new Set([
  "P1001",
  "P1002",
  "P1008",
  "P1017",
  "P2024",
  "ECONNRESET",
  "ETIMEDOUT",
  "ECONNREFUSED",
  "EHOSTUNREACH",
  "ENETUNREACH",
]);

class ErreurScript extends Error {}

function obtenirNomHoteBase(): string {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new ErreurScript(
      "La variable d'environnement DATABASE_URL est requise.",
    );
  }

  let url: URL;
  try {
    url = new URL(connectionString);
  } catch {
    throw new ErreurScript(
      "La variable DATABASE_URL ne contient pas une URL PostgreSQL valide.",
    );
  }

  if (
    (url.protocol !== "postgresql:" && url.protocol !== "postgres:") ||
    !url.hostname
  ) {
    throw new ErreurScript(
      "La variable DATABASE_URL ne contient pas un nom d'hôte PostgreSQL valide.",
    );
  }

  return url.hostname;
}

function obtenirCodeErreur(
  error: unknown,
  profondeur = 0,
): string | undefined {
  if (!(error instanceof Error) || profondeur > 4) {
    return undefined;
  }

  const erreurAvecCause = error as Error & {
    cause?: unknown;
    code?: unknown;
  };

  if (typeof erreurAvecCause.code === "string") {
    return erreurAvecCause.code;
  }

  return obtenirCodeErreur(erreurAvecCause.cause, profondeur + 1);
}

function formaterErreurEnFrancais(error: unknown): string {
  if (error instanceof ErreurScript) {
    return error.message;
  }

  const code = obtenirCodeErreur(error) ?? "INCONNU";
  if (code === "P2002") {
    return `Erreur ${code} : cette adresse e-mail existe déjà.`;
  }

  const message =
    error instanceof Error
      ? error.message
      : "Une erreur inattendue a empêché la création ou la vérification du compte.";

  return `Erreur ${code} : ${masquerSecrets(message)}`;
}

function masquerSecrets(message: string): string {
  let messageSecurise = message;
  const connectionString = process.env.DATABASE_URL;

  if (connectionString) {
    messageSecurise = messageSecurise.split(connectionString).join("[masqué]");

    const identifiants = /^postgres(?:ql)?:\/\/([^:@/]+)(?::([^@/]*))?@/i.exec(
      connectionString,
    );
    if (identifiants) {
      for (const identifiant of identifiants.slice(1)) {
        if (identifiant) {
          messageSecurise = messageSecurise
            .split(identifiant)
            .join("[masqué]");
        }
      }
    }
  }

  return messageSecurise
    .replace(/postgres(?:ql)?:\/\/[^\s"'<>]+/gi, "[chaîne de connexion masquée]")
    .replace(
      /\b(password|passwd|pwd|username|user)\s*[:=]\s*("[^"]*"|'[^']*'|[^\s,;]+)/gi,
      "$1=[masqué]",
    );
}

function estErreurConnexion(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }

  const erreurAvecCause = error as Error & {
    cause?: unknown;
    code?: unknown;
  };

  if (
    typeof erreurAvecCause.code === "string" &&
    codesErreurConnexion.has(erreurAvecCause.code)
  ) {
    return true;
  }

  if (erreurAvecCause.cause instanceof Error) {
    return estErreurConnexion(erreurAvecCause.cause);
  }

  return /P1001|P1002|P1008|P1017|P2024|ECONNRESET|ETIMEDOUT|ECONNREFUSED|EHOSTUNREACH|ENETUNREACH/i.test(
    error.message,
  );
}

async function avecTentativesNeon<T>(
  operation: () => Promise<T>,
): Promise<T> {
  const nombreTentatives = 3;

  for (let tentative = 1; tentative <= nombreTentatives; tentative += 1) {
    try {
      return await operation();
    } catch (error) {
      if (!estErreurConnexion(error)) {
        throw error;
      }

      if (tentative === nombreTentatives) {
        throw error;
      }

      stdout.write(
        `Connexion à Neon lente ; nouvelle tentative ${tentative + 1}/${nombreTentatives}.\n`,
      );
      await attendre(1000 * tentative);
    }
  }

  throw new ErreurScript("La création du compte administrateur a échoué.");
}

async function demanderMotDePasse(): Promise<string> {
  if (!stdin.isTTY || !stdout.isTTY) {
    throw new ErreurScript(
      "La saisie du mot de passe exige un terminal interactif.",
    );
  }

  stdout.write("Mot de passe (12 caractères minimum) : ");
  stdin.setRawMode(true);
  stdin.setEncoding("utf8");
  stdin.resume();

  return new Promise((resolve, reject) => {
    let motDePasse = "";
    let modeBrutActif = true;

    function nettoyer() {
      if (modeBrutActif) {
        stdin.setRawMode(false);
        stdin.pause();
        stdin.removeListener("data", traiterSaisie);
        modeBrutActif = false;
        stdout.write("\n");
      }
    }

    function traiterSaisie(fragment: string) {
      if (fragment === "\u0003") {
        nettoyer();
        reject(new ErreurScript("Saisie annulée."));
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

async function creerPremierAdministrateur() {
  const nomHote = obtenirNomHoteBase();
  stdout.write(`Nom d’hôte de la base : ${nomHote}\n`);

  const { prisma } = await import("../lib/prisma");

  try {
    const saisie = createInterface({ input: stdin, output: stdout });
    const email = (await saisie.question("Adresse e-mail administrateur : "))
      .trim()
      .toLowerCase();
    saisie.close();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new ErreurScript("Veuillez saisir une adresse e-mail valide.");
    }

    const motDePasse = await demanderMotDePasse();
    if (motDePasse.length < 12) {
      throw new ErreurScript(
        "Le mot de passe doit contenir au moins 12 caractères.",
      );
    }
    if (Buffer.byteLength(motDePasse, "utf8") > 72) {
      throw new ErreurScript("Le mot de passe ne peut pas dépasser 72 octets.");
    }

    const motDePasseHache = await bcrypt.hash(motDePasse, 12);

    const nombreAvantCreation = await avecTentativesNeon(() =>
      prisma.user.count(),
    );
    if (nombreAvantCreation > 0) {
      throw new ErreurScript("Un compte administrateur existe déjà.");
    }

    await avecTentativesNeon(() =>
      prisma.user.create({
        data: {
          email,
          motDePasseHache,
        },
      }),
    );

    return await avecTentativesNeon(() => prisma.user.count());
  } finally {
    await prisma.$disconnect();
  }
}

creerPremierAdministrateur()
  .then((nombreUtilisateurs) => {
    stdout.write("Compte administrateur créé\n");
    stdout.write(`Nombre d'utilisateurs en base : ${nombreUtilisateurs}\n`);
  })
  .catch((erreur: unknown) => {
    console.error(formaterErreurEnFrancais(erreur));
    process.exitCode = 1;
  })
