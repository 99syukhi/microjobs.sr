import { prisma } from "@/lib/prisma";

const DAY = 24 * 60 * 60 * 1000;

const USER_LIMITS = {
  cv: 5,
  match: 20,
  applicants: 10,
} as const;

/**
 * Records one AI request. Returns false when the user or the whole site
 * has reached its limit for the last 24 hours.
 */
export async function consumeAiQuota(
  userId: string,
  feature: keyof typeof USER_LIMITS
) {
  const createdAt = { gt: new Date(Date.now() - DAY) };
  const siteLimit = Number(process.env.AI_DAILY_LIMIT) || 300;

  const [userCount, siteCount] = await Promise.all([
    prisma.aiUsage.count({ where: { userId, feature, createdAt } }),
    prisma.aiUsage.count({ where: { createdAt } }),
  ]);

  if (userCount >= USER_LIMITS[feature] || siteCount >= siteLimit) {
    return false;
  }

  await prisma.aiUsage.create({ data: { userId, feature } });

  return true;
}
