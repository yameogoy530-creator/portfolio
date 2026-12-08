import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { auth } from "@/auth";
import MenuAdministration from "@/components/admin/MenuAdministration";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export const instant = false;

export default function AdministrationLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={null}>
      <VerifierSession>{children}</VerifierSession>
    </Suspense>
  );
}

async function VerifierSession({ children }: { children: ReactNode }) {
  await io();
  const session = await auth();

  if (!session) {
    redirect("/admin/connexion");
  }

  return (
    <div className="min-h-full bg-fond">
      <div className="mx-auto flex min-h-full max-w-[1440px] flex-col md:flex-row">
        <MenuAdministration />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
