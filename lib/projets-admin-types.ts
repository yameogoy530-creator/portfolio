export type EtatFormulaireProjet = {
  erreur?: string;
  erreursChamps?: Record<string, string>;
  projetId?: string;
  succes?: string;
};

export type ImageProjetAdmin = {
  id: string;
  url: string;
  texteAlt: string | null;
  ordre: number;
};

export type CategorieAdmin = {
  id: string;
  nom: string;
};

export type ProjetFormulaireAdmin = {
  id: string;
  titre: string;
  imagePrincipale: string;
  images: ImageProjetAdmin[];
  slug: string;
  descriptionCourte: string;
  descriptionDetaillee: string;
  categorieId: string;
  technologies: string[];
  lienGithub: string;
  lienDemo: string;
  dateRealisation: string;
  ordre: number;
  statut: "DRAFT" | "PUBLISHED";
};
