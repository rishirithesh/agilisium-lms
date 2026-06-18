/*
  Warnings:

  - You are about to drop the column `courseId` on the `Session` table. All the data in the column will be lost.
  - Added the required column `moduleId` to the `Session` table without a default value. This is not possible if the table is not empty.

*/

-- CreateTable
CREATE TABLE "Module" (
    "id" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Module_pkey" PRIMARY KEY ("id")
);

-- Create default modules for each course
-- This uses existing sessions to determine which courses need modules
INSERT INTO "Module" (id, "courseId", title, description, "order", "createdAt", "updatedAt")
SELECT
    gen_random_uuid()::text,
    "Session"."courseId",
    'Default Module',
    'Default module for existing sessions',
    0,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM (
    SELECT DISTINCT "courseId" FROM "Session"
) AS "Session";

-- DropForeignKey
ALTER TABLE "Session" DROP CONSTRAINT "Session_courseId_fkey";

-- DropIndex
DROP INDEX "Session_courseId_idx";

-- Add moduleId column temporarily allowing NULL
ALTER TABLE "Session" ADD COLUMN "moduleId" TEXT;

-- Update moduleId for existing sessions to their course's default module
UPDATE "Session" s
SET "moduleId" = (
    SELECT m.id FROM "Module" m WHERE m."courseId" = s."courseId" LIMIT 1
);

-- Now drop the old courseId and make moduleId NOT NULL
ALTER TABLE "Session" DROP COLUMN "courseId";
ALTER TABLE "Session" ALTER COLUMN "moduleId" SET NOT NULL;

-- CreateIndex
CREATE INDEX "Module_courseId_idx" ON "Module"("courseId");

-- CreateIndex
CREATE INDEX "Session_moduleId_idx" ON "Session"("moduleId");

-- AddForeignKey
ALTER TABLE "Module" ADD CONSTRAINT "Module_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "Module"("id") ON DELETE CASCADE ON UPDATE CASCADE;
