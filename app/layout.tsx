import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import {
  DM_Sans,
  JetBrains_Mono,
  Playfair_Display,
} from "next/font/google";
import { MotionConfig } from "motion/react";
import EnTete from "@/components/EnTete";
import PiedDePage from "@/components/PiedDePage";
import { lectureSecurisee } from "@/lib/securise";
import { prisma } from "@/lib/prisma";
import { absoluteUrl, metadataBase } from "@/lib/seo";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  await io();
  const parametres = await lectureSecurisee(
    () =>
      prisma.settings.findUnique({
        where: { id: "principal" },
        select: { titreSite: true, description: true },
      }),
    null,
  );
  const titreSite =
    parametres?.titreSite?.trim() || "yannick.dev | Portfolio";
  const description =
    parametres?.description?.trim() ||
    "Portfolio d'étudiant en informatique de gestion.";

  return {
    metadataBase,
    title: {
      default: titreSite,
      template: "%s | Yannick",
    },
    description,
    openGraph: {
      type: "website",
      locale: "fr_FR",
      siteName: titreSite,
      title: titreSite,
      description,
      url: absoluteUrl("/"),
    },
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${dmSans.variable} ${playfairDisplay.variable} ${jetBrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-screen flex flex-col">
        <MotionConfig reducedMotion="user">
          <a
            className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-[100] focus-visible:rounded-lg focus-visible:bg-white focus-visible:px-4 focus-visible:py-3 focus-visible:font-medium focus-visible:text-aubergine focus-visible:shadow-lg"
            href="#contenu"
          >
            Aller au contenu principal
          </a>
          <EnTete />
          <main className="flex-1" id="contenu" tabIndex={-1}>
            {children}
          </main>
          <Suspense fallback={null}>
            <PiedDePage />
          </Suspense>
        </MotionConfig>
      </body>
    </html>
  );
}
