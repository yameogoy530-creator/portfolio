"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

type ApparitionProps = {
  children: ReactNode;
  decalage?: number;
  className?: string;
};

export default function Apparition({
  children,
  decalage = 0,
  className,
}: ApparitionProps) {
  const elementRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const prefereMouvementReduit = useReducedMotion();

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      typeof IntersectionObserver === "undefined"
    ) {
      return;
    }

    const observateur = new IntersectionObserver(
      ([entree]) => {
        if (entree.isIntersecting) {
          setVisible(true);
          observateur.disconnect();
        } else if (entree.boundingClientRect.top >= 0) {
          setVisible(false);
        }
      },
      { threshold: 0.1 },
    );
    observateur.observe(element);

    return () => observateur.disconnect();
  }, []);

  const afficher = visible || prefereMouvementReduit;

  return (
    <motion.div
      animate={afficher ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
      className={className}
      initial={false}
      ref={elementRef}
      transition={
        prefereMouvementReduit
          ? { duration: 0 }
          : { delay: Math.max(0, decalage), duration: 0.5, ease: "easeOut" }
      }
    >
      {children}
    </motion.div>
  );
}
