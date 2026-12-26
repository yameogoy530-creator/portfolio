import assert from "node:assert/strict";
import { test } from "node:test";
import { validerMessage } from "../lib/validation-contact";

function formContact(valeurs: Record<string, string>): FormData {
  const formData = new FormData();
  for (const [champ, valeur] of Object.entries(valeurs)) {
    formData.set(champ, valeur);
  }
  return formData;
}

test("valide et normalise un message de contact", () => {
  const resultat = validerMessage(
    formContact({
      nom: "  Yannick  ",
      email: "  yannick@example.com  ",
      message: "  Bonjour, je vous contacte.  ",
    }),
  );

  assert.deepEqual(resultat, {
    donnees: {
      nom: "Yannick",
      email: "yannick@example.com",
      message: "Bonjour, je vous contacte.",
    },
  });
});

test("refuse les champs de contact hors limites", () => {
  const resultat = validerMessage(
    formContact({
      nom: "A",
      email: "adresse-invalide",
      message: "Court",
    }),
  );

  assert.ok("erreursChamps" in resultat);
  assert.deepEqual(Object.keys(resultat.erreursChamps).sort(), [
    "email",
    "message",
    "nom",
  ]);
});

test("refuse un message qui dépasse la limite serveur", () => {
  const resultat = validerMessage(
    formContact({
      nom: "Yannick",
      email: "yannick@example.com",
      message: "x".repeat(2001),
    }),
  );

  assert.ok("erreursChamps" in resultat);
  assert.ok(resultat.erreursChamps.message);
});
