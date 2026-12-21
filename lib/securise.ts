const codesErreurConnexion = new Set([
  "P1001",
  "P1002",
  "P1008",
  "P1017",
  "P2024",
  "ECONNREFUSED",
  "ECONNRESET",
  "ETIMEDOUT",
  "EHOSTUNREACH",
  "ENETUNREACH",
  "EPIPE",
  "ENOTFOUND",
  "EAI_AGAIN",
  "57P01",
  "57P02",
  "57P03",
  "08000",
  "08001",
  "08003",
  "08004",
  "08006",
  "08007",
  "08P01",
]);

function estErreurDeConnexion(erreur: unknown): boolean {
  const aExaminer: unknown[] = [erreur];
  const erreursExaminees = new Set<object>();
  const messageConnexion =
    /can't reach|could not connect|connection (?:terminated|closed|refused|timed out|timeout)|server closed the connection|timeout expired/i;

  while (aExaminer.length > 0) {
    const courante = aExaminer.pop();
    if (
      typeof courante !== "object" ||
      courante === null ||
      erreursExaminees.has(courante)
    ) {
      continue;
    }

    erreursExaminees.add(courante);
    const detail = courante as {
      cause?: unknown;
      code?: unknown;
      errorCode?: unknown;
      message?: unknown;
    };

    if (
      (typeof detail.code === "string" &&
        codesErreurConnexion.has(detail.code)) ||
      (typeof detail.errorCode === "string" &&
        codesErreurConnexion.has(detail.errorCode))
    ) {
      return true;
    }

    if (
      typeof detail.message === "string" &&
      messageConnexion.test(detail.message)
    ) {
      return true;
    }

    if (detail.cause !== undefined) {
      aExaminer.push(detail.cause);
    }
  }

  return false;
}

function attendre(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function lectureSecurisee<T>(
  operation: () => Promise<T>,
  valeurParDefaut: T,
): Promise<T> {
  for (let tentative = 0; tentative < 2; tentative += 1) {
    try {
      return await operation();
    } catch (erreur) {
      if (!estErreurDeConnexion(erreur)) {
        throw erreur;
      }

      if (tentative === 0) {
        await attendre(1_000);
        continue;
      }

      console.error(
        "Lecture de la base de données impossible après une nouvelle tentative.",
        erreur,
      );
      return valeurParDefaut;
    }
  }

  return valeurParDefaut;
}
