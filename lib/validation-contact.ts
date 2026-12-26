export type ResultatValidationMessage =
  | {
      erreursChamps: {
        nom?: string;
        email?: string;
        message?: string;
      };
    }
  | {
      donnees: {
        nom: string;
        email: string;
        message: string;
      };
    };

const adresseEmailValide = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function texteFormulaire(formData: FormData, champ: string): string {
  const valeur = formData.get(champ);
  return typeof valeur === "string" ? valeur.trim() : "";
}

export function validerMessage(
  formData: FormData,
): ResultatValidationMessage {
  const nom = texteFormulaire(formData, "nom");
  const email = texteFormulaire(formData, "email");
  const message = texteFormulaire(formData, "message");
  const erreursChamps: NonNullable<
    Extract<ResultatValidationMessage, { erreursChamps: unknown }>["erreursChamps"]
  > = {};

  if (nom.length < 2 || nom.length > 100) {
    erreursChamps.nom = "Le nom doit contenir entre 2 et 100 caractères.";
  }
  if (
    email.length > 254 ||
    !adresseEmailValide.test(email)
  ) {
    erreursChamps.email = "Veuillez saisir une adresse e-mail valide.";
  }
  if (message.length < 10 || message.length > 2000) {
    erreursChamps.message =
      "Le message doit contenir entre 10 et 2 000 caractères.";
  }

  return Object.keys(erreursChamps).length > 0
    ? { erreursChamps }
    : { donnees: { nom, email, message } };
}
