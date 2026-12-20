"use client";

import { motion, useReducedMotion } from "motion/react";

export default function SphereLilas() {
  const prefereMouvementReduit = useReducedMotion();

  return (
    <motion.div
      animate={
        prefereMouvementReduit
          ? { x: 0, y: 0 }
          : {
              x: [0, 2, -2, 0],
              y: [0, -2, 2, 0],
            }
      }
      aria-hidden="true"
      className="absolute top-0 right-0 aspect-square w-2/3 rounded-full bg-lilas"
      initial={false}
      transition={
        prefereMouvementReduit
          ? { duration: 0 }
          : { duration: 18, ease: "easeInOut", repeat: Infinity }
      }
    />
  );
}
