-- AlterTable
ALTER TABLE "Subscription" ADD COLUMN     "cancellationEffectiveAt" TIMESTAMP(3),
ADD COLUMN     "cancellationScheduled" BOOLEAN NOT NULL DEFAULT false;
