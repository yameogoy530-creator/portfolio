import type { Metadata } from "next";
import { Suspense } from "react";
import Hero from "@/components/Hero";
import SectionApropos from "@/components/accueil/SectionApropos";
import SectionArticles from "@/components/accueil/SectionArticles";
import SectionApproche from "@/components/accueil/SectionApproche";
import SectionContact from "@/components/accueil/SectionContact";
import SectionProjets from "@/components/accueil/SectionProjets";
import { absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  alternates: { canonical: absoluteUrl("/") },
};

export default function Home() {
  return (
    <>
      <Suspense fallback={null}>
        <Hero />
      </Suspense>
      <SectionApproche />
      <SectionProjets />
      <SectionArticles />
      <SectionApropos />
      <SectionContact />
    </>
  );
}
