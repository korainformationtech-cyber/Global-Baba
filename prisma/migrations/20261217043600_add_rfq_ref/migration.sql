-- AlterTable
ALTER TABLE "rfqs" ADD COLUMN "rfqRef" TEXT;

-- Backfill existing RFQs with their 10-char uppercase ID suffix
UPDATE "rfqs" SET "rfqRef" = UPPER(RIGHT("id", 10)) WHERE "rfqRef" IS NULL;

-- CreateIndex
CREATE UNIQUE INDEX "rfqs_rfqRef_key" ON "rfqs"("rfqRef");
