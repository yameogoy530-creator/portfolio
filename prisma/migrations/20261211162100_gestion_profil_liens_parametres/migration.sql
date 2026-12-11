-- AlterTable
ALTER TABLE "Profile" ADD COLUMN     "accroche" TEXT,
ADD COLUMN     "emailPublic" TEXT,
ADD COLUMN     "photoAlt" TEXT,
ADD COLUMN     "presentationCourte" TEXT;

-- Keep the earliest existing profile as the canonical profile without deleting any row.
UPDATE "Profile"
SET "id" = '00000000-0000-4000-8000-000000000001'::UUID
WHERE "id" = (
    SELECT "id"
    FROM "Profile"
    ORDER BY "createdAt" ASC, "id" ASC
    LIMIT 1
)
AND NOT EXISTS (
    SELECT 1
    FROM "Profile"
    WHERE "id" = '00000000-0000-4000-8000-000000000001'::UUID
);

-- AlterTable
ALTER TABLE "SocialLink" ADD COLUMN     "plateforme" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "visible" BOOLEAN NOT NULL DEFAULT true;

-- CreateTable
CREATE TABLE "Settings" (
    "id" TEXT NOT NULL DEFAULT 'principal',
    "titreSite" TEXT,
    "description" VARCHAR(300),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Settings_pkey" PRIMARY KEY ("id")
);
