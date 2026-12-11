import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import {
  DM_Sans,
  JetBrains_Mono,
  Playfair_Display,
} from "next/font/google";
import EnTete from "@/components/EnTete";
import PiedDePage from "@/components/PiedDePage";
import { prisma } from "@/lib/prisma";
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
  const parametres = await prisma.settings.findUnique({
    where: { id: "principal" },
    select: { titreSite: true, description: true },
  });

  return {
    title: {
      default: parametres?.titreSite?.trim() || "Yannick | Portfolio",
      template: "%s | Yannick",
    },
    description:
      parametres?.description?.trim() ||
      "Portfolio d'étudiant en informatique de gestion.",
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${dmSans.variable} ${playfairDisplay.variable} ${jetBrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-screen flex flex-col">
        <EnTete />
        <main className="flex-1">{children}</main>
        <Suspense fallback={null}>
          <PiedDePage />
        </Suspense>
      </body>
    </html>
  );
}
