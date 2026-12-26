import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { createServer } from "node:net";
import { once } from "node:events";
import { test, before, after } from "node:test";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const racineProjet = resolve(fileURLToPath(new URL("..", import.meta.url)));
const executableNext = resolve(racineProjet, "node_modules/next/dist/bin/next");
let serveur: ChildProcess | undefined;
let adresseBase: string;

async function obtenirPortDisponible(): Promise<number> {
  const serveurPort = createServer();
  await new Promise<void>((resolveEcoute, rejeter) => {
    serveurPort.once("error", rejeter);
    serveurPort.listen(0, "127.0.0.1", resolveEcoute);
  });

  const adresse = serveurPort.address();
  if (!adresse || typeof adresse === "string") {
    serveurPort.close();
    throw new Error("Impossible de réserver un port de test.");
  }

  await new Promise<void>((resolveFermeture, rejeter) => {
    serveurPort.close((erreur) => {
      if (erreur) rejeter(erreur);
      else resolveFermeture();
    });
  });
  return adresse.port;
}

before(async () => {
  const port = await obtenirPortDisponible();
  adresseBase = `http://127.0.0.1:${port}`;
  serveur = spawn(
    process.execPath,
    [executableNext, "start", "--hostname", "127.0.0.1", "--port", String(port)],
    {
      cwd: racineProjet,
      env: process.env,
      stdio: "ignore",
    },
  );

  const heureLimite = Date.now() + 60_000;
  while (Date.now() < heureLimite) {
    if (serveur.exitCode !== null) {
      throw new Error(
        "Le serveur de test s'est arrêté au démarrage. Exécutez d'abord npm run build.",
      );
    }

    try {
      const reponse = await fetch(`${adresseBase}/admin/connexion`);
      if (reponse.ok) return;
    } catch {
      // Le serveur n'est pas encore prêt.
    }
    await new Promise((resolveAttente) => setTimeout(resolveAttente, 250));
  }

  throw new Error("Le serveur de test n'a pas démarré dans le délai prévu.");
});

after(async () => {
  if (!serveur || serveur.exitCode !== null) return;
  serveur.kill();
  await once(serveur, "exit");
});

test("les pages d'administration redirigent un visiteur non connecté", async () => {
  for (const chemin of ["/admin", "/admin/projets"]) {
    const reponse = await fetch(`${adresseBase}${chemin}`, {
      redirect: "manual",
    });

    if ([302, 303, 307, 308].includes(reponse.status)) {
      const destination = reponse.headers.get("location");
      assert.ok(destination, `${chemin} doit fournir une destination.`);
      assert.equal(
        new URL(destination, adresseBase).pathname,
        "/admin/connexion",
      );
      continue;
    }

    const contenu = await reponse.text();
    assert.equal(
      reponse.status,
      200,
      `${chemin} doit rediriger le visiteur non authentifié.`,
    );
    assert.ok(
      contenu.includes("/admin/connexion"),
      `${chemin} doit intégrer la redirection vers la connexion au rendu serveur.`,
    );
  }

  const pageConnexion = await fetch(`${adresseBase}/admin/connexion`);
  assert.equal(pageConnexion.status, 200);
  assert.match(await pageConnexion.text(), /Connexion/);
});
