-- AlterTable
ALTER TABLE "Message" ADD COLUMN     "empreinteVisiteur" VARCHAR(64);

-- CreateIndex
CREATE INDEX "Message_empreinteVisiteur_date_idx" ON "Message"("empreinteVisiteur", "date");
