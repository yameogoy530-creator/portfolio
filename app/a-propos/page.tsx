import type { Metadata } from "next";
import Conteneur from "@/components/Conteneur";
import EnTetePage from "@/components/EnTetePage";

export const metadata: Metadata = {
  title: "À propos",
};

export default function AProposPage() {
  return (
    <>
      <EnTetePage
        label="03 / À PROPOS"
        titre="À propos"
        intro="Je suis Yannick, étudiant en informatique de gestion au Burkina Faso (niveau Bac+2). J'aime partir d'un problème concret et construire une solution claire."
      />
      <Conteneur>
        <p className="mb-20 font-mono text-xs uppercase tracking-[0.16em] text-aubergine/75 sm:mb-28">
          Contenu provisoire
        </p>
      </Conteneur>
    </>
  );
}
