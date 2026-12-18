"use server";

import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type DecisionResult =
  | { success: true; conversationId: string | null }
  | { success: false; error: string };

/**
 * The job owner accepts or rejects an applicant. The choice can be changed later.
 * Accepting opens a chat about the job for the two of them.
 */
export async function decideApplication(
  applicationId: string,
  status: "ACCEPTED" | "REJECTED"
): Promise<DecisionResult> {
  const user = await getCurrentUser();

  if (!user?.isActive) {
    return { success: false, error: "You must be logged in." };
  }

  if (status !== "ACCEPTED" && status !== "REJECTED") {
    return { success: false, error: "Something went wrong. Please try again." };
  }

  const application = await prisma.jobApplication.findFirst({
    where: { id: applicationId, job: { creatorId: user.id } },
    select: { id: true, status: true, userId: true },
  });

  if (!application) {
    return { success: false, error: "This application no longer exists." };
  }

  const conversationId = await prisma.$transaction(async (tx) => {
    if (application.status !== status) {
      const now = new Date();

      await tx.jobApplication.update({
        where: { id: application.id },
        data: {
          status,
          decidedAt: now,
          ownerSeenAt: now,
          applicantSeenAt: null,
        },
      });
    }

    if (status === "REJECTED") {
      return null;
    }

    const conversation = await tx.conversation.upsert({
      where: { applicationId: application.id },
      create: {
        applicationId: application.id,
        starterId: user.id,
        receiverId: application.userId,
      },
      update: {},
    });

    return conversation.id;
  });

  return { success: true, conversationId };
}

/** Clears the notifications for applications the user has now looked at. */
export async function markApplicationsSeen(applicationIds: string[]) {
  const user = await getCurrentUser();

  if (!user || !Array.isArray(applicationIds)) {
    return;
  }

  const now = new Date();

  await prisma.$transaction([
    prisma.jobApplication.updateMany({
      where: {
        id: { in: applicationIds },
        job: { creatorId: user.id },
        ownerSeenAt: null,
      },
      data: { ownerSeenAt: now },
    }),
    prisma.jobApplication.updateMany({
      where: {
        id: { in: applicationIds },
        userId: user.id,
        decidedAt: { not: null },
        applicantSeenAt: null,
      },
      data: { applicantSeenAt: now },
    }),
  ]);
}
