-- AlterTable
ALTER TABLE "Job" ADD COLUMN     "closedByAdmin" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "JobApplication" ADD COLUMN     "applicantSeenAt" TIMESTAMP(3),
ADD COLUMN     "decidedAt" TIMESTAMP(3),
ADD COLUMN     "ownerSeenAt" TIMESTAMP(3);

-- Until now only administrators could close a job.
UPDATE "Job" SET "closedByAdmin" = true WHERE "status" = 'CLOSED';
