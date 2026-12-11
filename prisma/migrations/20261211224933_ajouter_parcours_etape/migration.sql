-- CreateEnum
CREATE TYPE "TypeParcoursEtape" AS ENUM ('FORMATION', 'EXPERIENCE', 'REALISATION');

-- CreateTable
CREATE TABLE "ParcoursEtape" (
    "id" UUID NOT NULL,
    "type" "TypeParcoursEtape" NOT NULL,
    "titre" TEXT NOT NULL,
    "organisme" TEXT,
    "lieu" TEXT,
    "dateDebut" TIMESTAMP(3) NOT NULL,
    "dateFin" TIMESTAMP(3),
    "enCours" BOOLEAN NOT NULL DEFAULT false,
    "description" VARCHAR(2000),
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ParcoursEtape_pkey" PRIMARY KEY ("id")
);
