-- AlterTable
ALTER TABLE "Article" ADD COLUMN     "categorie" TEXT,
ADD COLUMN     "extrait" VARCHAR(300) NOT NULL DEFAULT '',
ADD COLUMN     "imageCouverture" TEXT,
ADD COLUMN     "texteAltImage" TEXT;
