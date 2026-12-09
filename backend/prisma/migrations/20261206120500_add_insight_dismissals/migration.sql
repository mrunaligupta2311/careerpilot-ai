-- CreateTable
CREATE TABLE "InsightDismissal" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "itemType" TEXT NOT NULL,
    "itemValue" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InsightDismissal_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "InsightDismissal_userId_idx" ON "InsightDismissal"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "InsightDismissal_userId_itemType_itemValue_key" ON "InsightDismissal"("userId", "itemType", "itemValue");
