import assert from "node:assert/strict";
import { test } from "node:test";
import { validerProjet } from "../lib/validation-projet";

function formProjet(
  modifications: Record<string, string> = {},
): FormData {
  const valeurs: Record<string, string> = {
    titre: "Projet test",
    slug: "projet-test",
    descriptionCourte: "Une description courte.",
    descriptionDetaillee: "Une description détaillée du projet.",
    categorieId: "categorie-existante",
    nouvelleCategorie: "",
    technologies: "TypeScript, Next.js",
    lienGithub: "",
    lienDemo: "",
    dateRealisation: "2026-12-01",
    ordre: "0",
    statut: "DRAFT",
    ...modifications,
  };
  const formData = new FormData();
  for (const [champ, valeur] of Object.entries(valeurs)) {
    formData.set(champ, valeur);
  }
  return formData;
}

test("accepte un brouillon sans liens externes et normalise les technologies", () => {
  const resultat = validerProjet(
    formProjet({
      slug: "  Projet-Test  ",
      technologies: " TypeScript, typescript, Next.js ",
    }),
  );

  assert.ok("donnees" in resultat);
  assert.equal(resultat.donnees.statut, "DRAFT");
  assert.equal(resultat.donnees.slug, "projet-test");
  assert.equal(resultat.donnees.lienGithub, null);
  assert.equal(resultat.donnees.lienDemo, null);
  assert.deepEqual(resultat.donnees.technologies, ["typescript", "Next.js"]);
});

test("refuse les protocoles non web et les dates impossibles", () => {
  const resultat = validerProjet(
    formProjet({
      lienGithub: "javascript:alert(1)",
      dateRealisation: "2026-02-30",
    }),
  );

  assert.ok("erreursChamps" in resultat);
  assert.ok(resultat.erreursChamps.lienGithub);
  assert.ok(resultat.erreursChamps.dateRealisation);
});

test("refuse les slugs avec des espaces ou des majuscules internes", () => {
  const resultat = validerProjet(formProjet({ slug: "mon projet" }));

  assert.ok("erreursChamps" in resultat);
  assert.ok(resultat.erreursChamps.slug);
});
