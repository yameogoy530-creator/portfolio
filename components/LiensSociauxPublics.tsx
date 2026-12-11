type LienPublic = {
  id: string;
  plateforme: string;
  libelle: string;
  url: string;
};

export default function LiensSociauxPublics({
  liens,
}: {
  liens: LienPublic[];
}) {
  if (liens.length === 0) return null;

  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-3">
      {liens.map((lien) => (
        <li key={lien.id}>
          <a
            className="inline-flex min-h-10 items-center text-sm text-encre underline decoration-encre/30 underline-offset-4 transition-colors hover:text-violet focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
            href={lien.url}
            rel="noopener noreferrer"
            target="_blank"
          >
            {lien.libelle || lien.plateforme}
          </a>
        </li>
      ))}
    </ul>
  );
}
