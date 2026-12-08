import type { Metadata } from "next";
import {
  DM_Sans,
  JetBrains_Mono,
  Playfair_Display,
} from "next/font/google";
import EnTete from "@/components/EnTete";
import PiedDePage from "@/components/PiedDePage";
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

export const metadata: Metadata = {
  title: {
    default: "Yannick | Portfolio",
    template: "%s | Yannick",
  },
  description: "Portfolio d'étudiant en informatique de gestion.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${dmSans.variable} ${playfairDisplay.variable} ${jetBrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-screen flex flex-col">
        <EnTete />
        <main className="flex-1">{children}</main>
        <PiedDePage />
      </body>
    </html>
  );
}
