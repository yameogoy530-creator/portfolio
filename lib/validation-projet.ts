export type ProjetValide = {
  titre: string;
  slug: string;
  descriptionCourte: string;
  descriptionDetaillee: string;
  categorieId: string;
  nouvelleCategorie: string;
  technologies: string[];
  lienGithub: string | null;
  lienDemo: string | null;
  dateRealisation: Date;
  ordre: number;
  statut: "DRAFT" | "PUBLISHED";
};

export type ResultatValidationProjet =
  | { donnees: ProjetValide }
  | { erreursChamps: Record<string, string> };

const statutProjet = {
  brouillon: "DRAFT",
  publie: "PUBLISHED",
} as const;

function valeurTexte(formData: FormData, nom: string): string {
  const valeur = formData.get(nom);
  return typeof valeur === "string" ? valeur.trim() : "";
}

function urlWebValide(valeur: string): boolean {
  try {
    const url = new URL(valeur);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function validerProjet(formData: FormData): ResultatValidationProjet {
  const erreursChamps: Record<string, string> = {};
  const titre = valeurTexte(formData, "titre");
  const slug = valeurTexte(formData, "slug").toLowerCase();
  const descriptionCourte = valeurTexte(formData, "descriptionCourte");
  const descriptionDetaillee = valeurTexte(formData, "descriptionDetaillee");
  const categorieId = valeurTexte(formData, "categorieId");
  const nouvelleCategorie = valeurTexte(formData, "nouvelleCategorie");
  const technologiesBrutes = valeurTexte(formData, "technologies");
  const lienGithubBrut = valeurTexte(formData, "lienGithub");
  const lienDemoBrut = valeurTexte(formData, "lienDemo");
  const dateBrute = valeurTexte(formData, "dateRealisation");
  const ordreBrut = valeurTexte(formData, "ordre");
  const statutBrut = valeurTexte(formData, "statut");

  if (titre.length < 2 || titre.length > 150) {
    erreursChamps.titre = "Le titre doit contenir entre 2 et 150 caractères.";
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 150) {
    erreursChamps.slug =
      "Saisissez un slug valide, en minuscules et sans espaces.";
  }
  if (!descriptionCourte || descriptionCourte.length > 300) {
    erreursChamps.descriptionCourte =
      "La description courte est obligatoire (300 caractères maximum).";
  }
  if (!descriptionDetaillee || descriptionDetaillee.length > 20000) {
    erreursChamps.descriptionDetaillee =
      "La description détaillée est obligatoire (20 000 caractères maximum).";
  }
  if (
    (!categorieId && !nouvelleCategorie) ||
    nouvelleCategorie.length > 100
  ) {
    erreursChamps.categorie =
      "Choisissez une catégorie ou saisissez-en une nouvelle (100 caractères maximum).";
  }

  const technologies = Array.from(
    new Map(
      technologiesBrutes
        .split(",")
        .map((nom) => nom.trim())
        .filter(Boolean)
        .map((nom) => [nom.toLocaleLowerCase("fr"), nom]),
    ).values(),
  );
  if (technologies.some((nom) => nom.length > 80)) {
    erreursChamps.technologies =
      "Chaque technologie doit contenir au maximum 80 caractères.";
  }

  for (const [champ, valeur] of [
    ["lienGithub", lienGithubBrut],
    ["lienDemo", lienDemoBrut],
  ] as const) {
    if (valeur && !urlWebValide(valeur)) {
      erreursChamps[champ] =
        "Saisissez une URL commençant par http:// ou https://.";
    }
  }

  const dateValide = /^\d{4}-\d{2}-\d{2}$/.test(dateBrute);
  const dateRealisation = dateValide
    ? new Date(`${dateBrute}T00:00:00.000Z`)
    : new Date(Number.NaN);
  if (
    Number.isNaN(dateRealisation.getTime()) ||
    dateRealisation.toISOString().slice(0, 10) !== dateBrute
  ) {
    erreursChamps.dateRealisation = "Saisissez une date de réalisation valide.";
  }

  const ordre = Number(ordreBrut);
  if (!/^\d+$/.test(ordreBrut) || !Number.isSafeInteger(ordre) || ordre < 0) {
    erreursChamps.ordre = "L'ordre doit être un nombre entier positif ou nul.";
  }
  if (
    statutBrut !== statutProjet.brouillon &&
    statutBrut !== statutProjet.publie
  ) {
    erreursChamps.statut = "Choisissez un statut valide.";
  }

  if (Object.keys(erreursChamps).length > 0) {
    return { erreursChamps };
  }

  return {
    donnees: {
      titre,
      slug,
      descriptionCourte,
      descriptionDetaillee,
      categorieId,
      nouvelleCategorie,
      technologies,
      lienGithub: lienGithubBrut || null,
      lienDemo: lienDemoBrut || null,
      dateRealisation,
      ordre,
      statut: statutBrut as ProjetValide["statut"],
    },
  };
}
