"use client";

import { useEffect, useState } from "react";

export default function AnneeCourante() {
  const [annee, setAnnee] = useState(() => new Date().getFullYear());

  useEffect(() => {
    const minuteur = window.setTimeout(() => {
      setAnnee(new Date().getFullYear());
    }, 0);

    return () => window.clearTimeout(minuteur);
  }, []);

  return annee;
}
