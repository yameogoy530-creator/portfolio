type BlocContenu =
  | { type: "paragraphe"; texte: string }
  | { type: "titre"; texte: string };

function decouperContenu(texte: string): BlocContenu[] {
  const blocs: BlocContenu[] = [];
  let lignesParagraphe: string[] = [];

  function terminerParagraphe() {
    if (lignesParagraphe.length > 0) {
      blocs.push({
        type: "paragraphe",
        texte: lignesParagraphe.join("\n"),
      });
      lignesParagraphe = [];
    }
  }

  for (const ligne of texte.split(/\r?\n/)) {
    if (!ligne.trim()) {
      terminerParagraphe();
    } else if (ligne.startsWith("##")) {
      terminerParagraphe();
      const titre = ligne.slice(2).trim();
      if (titre) blocs.push({ type: "titre", texte: titre });
    } else {
      lignesParagraphe.push(ligne.trim());
    }
  }
  terminerParagraphe();
  return blocs;
}

export function calculerTempsLecture(texte: string): number {
  const mots = texte.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(mots / 200));
}

export default function ContenuArticle({ texte }: { texte: string }) {
  return (
    <div className="space-y-6 text-base leading-8 text-aubergine sm:text-lg">
      {decouperContenu(texte).map((bloc, index) =>
        bloc.type === "titre" ? (
          <h2
            className="pt-4 font-serif text-2xl leading-tight text-aubergine sm:text-3xl"
            key={`titre-${index}`}
          >
            {bloc.texte}
          </h2>
        ) : (
          <p className="whitespace-pre-wrap" key={`paragraphe-${index}`}>
            {bloc.texte}
          </p>
        ),
      )}
    </div>
  );
}
