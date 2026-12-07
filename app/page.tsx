import Hero from "@/components/Hero";
import SectionApropos from "@/components/accueil/SectionApropos";
import SectionApproche from "@/components/accueil/SectionApproche";
import SectionContact from "@/components/accueil/SectionContact";
import SectionProjets from "@/components/accueil/SectionProjets";

export default function Home() {
  return (
    <>
      <Hero />
      <SectionApproche />
      <SectionProjets />
      <SectionApropos />
      <SectionContact />
    </>
  );
}
