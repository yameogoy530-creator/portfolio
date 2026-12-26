export function filtreProjetPublie(slug?: string) {
  return {
    statut: "PUBLISHED" as const,
    ...(slug ? { slug } : {}),
  };
}
