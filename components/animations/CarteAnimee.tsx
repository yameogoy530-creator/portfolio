"use client";

import type { FocusEvent, ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";

export default function CarteAnimee({ children }: { children: ReactNode }) {
  const prefereMouvementReduit = useReducedMotion();
  const [aLeFocus, setALeFocus] = useState(false);

  function gererPerteFocus(event: FocusEvent<HTMLDivElement>) {
    const prochainElement = event.relatedTarget;
    if (
      !(prochainElement instanceof Node) ||
      !event.currentTarget.contains(prochainElement)
    ) {
      setALeFocus(false);
    }
  }

  return (
    <motion.div
      animate={{ y: !prefereMouvementReduit && aLeFocus ? -4 : 0 }}
      className="h-full rounded-3xl hover:shadow-lg focus-within:shadow-lg"
      onBlurCapture={gererPerteFocus}
      onFocusCapture={() => setALeFocus(true)}
      transition={
        prefereMouvementReduit
          ? { duration: 0 }
          : { duration: 0.18, ease: "easeOut" }
      }
      whileHover={prefereMouvementReduit ? undefined : { y: -4 }}
    >
      {children}
    </motion.div>
  );
}
