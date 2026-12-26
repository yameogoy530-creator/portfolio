import assert from "node:assert/strict";
import { test } from "node:test";
import { filtreProjetPublie } from "../lib/projets-publics";

test("le filtre public exclut les brouillons, même pour une page de détail", () => {
  assert.deepEqual(filtreProjetPublie(), { statut: "PUBLISHED" });
  assert.deepEqual(filtreProjetPublie("projet-visible"), {
    statut: "PUBLISHED",
    slug: "projet-visible",
  });
});
