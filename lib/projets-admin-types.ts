export type EtatFormulaireProjet = {
  erreur?: string;
  erreursChamps?: Record<string, string>;
  succes?: string;
};

export type CategorieAdmin = {
  id: string;
  nom: string;
};

export type ProjetFormulaireAdmin = {
  id: string;
  titre: string;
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
