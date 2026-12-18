-- AlterTable
ALTER TABLE "Conversation" ADD COLUMN     "applicationId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Conversation_applicationId_key" ON "Conversation"("applicationId");

-- AddForeignKey
ALTER TABLE "Conversation" ADD CONSTRAINT "Conversation_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "JobApplication"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Give applications that were already accepted their chat.
INSERT INTO "Conversation" ("id", "applicationId", "starterId", "receiverId", "createdAt", "updatedAt")
SELECT 'job-' || a."id", a."id", j."creatorId", a."userId", CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM "JobApplication" a
JOIN "Job" j ON j."id" = a."jobId"
WHERE a."status" = 'ACCEPTED';
