import type { User } from "@/generated/prisma/client";
import { getJobMatches } from "@/lib/matching";
import { prisma } from "@/lib/prisma";

const WEEK = 7 * 24 * 60 * 60 * 1000;

export type DashboardStats = {
  profileViews: number;
  jobMatches: number;
  /** Null when nobody has messaged the user in the last 7 days. */
  responseRate: number | null;
};

/**
 * Share of conversations with a message received in the last 7 days
 * in which the user wrote back after the first of those messages.
 */
async function getResponseRate(userId: string, since: Date) {
  const messages = await prisma.message.findMany({
    where: {
      createdAt: { gt: since },
      conversation: { OR: [{ starterId: userId }, { receiverId: userId }] },
    },
    orderBy: { createdAt: "asc" },
    select: { conversationId: true, senderId: true },
  });

  const answered = new Map<string, boolean>();

  for (const { conversationId, senderId } of messages) {
    if (senderId !== userId) {
      answered.set(conversationId, answered.get(conversationId) ?? false);
    } else if (answered.has(conversationId)) {
      answered.set(conversationId, true);
    }
  }

  if (answered.size === 0) {
    return null;
  }

  const replies = [...answered.values()].filter(Boolean).length;

  return Math.round((replies / answered.size) * 100);
}

export async function getDashboardStats(
  user: Pick<User, "id" | "skills" | "bio" | "location">,
  matching?: Awaited<ReturnType<typeof getJobMatches>>
): Promise<DashboardStats> {
  const since = new Date(Date.now() - WEEK);

  const [profileViews, responseRate, matches] = await Promise.all([
    prisma.profileView.count({
      where: { profileId: user.id, createdAt: { gt: since } },
    }),
    getResponseRate(user.id, since),
    matching ?? getJobMatches(user),
  ]);

  return { profileViews, responseRate, jobMatches: matches.best.length };
}
