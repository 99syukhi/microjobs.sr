"use server";

import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** Counts one view per logged-in visitor per day. Your own visits do not count. */
export async function recordProfileView(profileId: string) {
  const viewer = await getCurrentUser();

  if (!viewer || typeof profileId !== "string" || viewer.id === profileId) {
    return;
  }

  try {
    await prisma.profileView.createMany({
      data: [{ profileId, viewerId: viewer.id, day: new Date() }],
      skipDuplicates: true,
    });
  } catch (error) {
    console.error("Failed to record profile view:", error);
  }
}
