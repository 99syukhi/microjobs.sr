import { prisma } from "@/lib/prisma";
import { classifyTalentProfilesCached } from "@/lib/ai/spam-cache";

/**
 * Public data for the homepage. Projects are private to their members, so only
 * their number is used. Returns null if the database is down, so the rest of
 * the homepage still works.
 */
export async function getHomeData() {
  const visibleTalent = { isActive: true, skills: { isEmpty: false } };

  try {
    const [talentCount, jobCount, projectCount, applicationCount, jobs, talent] =
      await Promise.all([
        prisma.user.count({ where: visibleTalent }),
        prisma.job.count({ where: { status: "OPEN" } }),
        prisma.project.count({ where: { status: "ACTIVE" } }),
        prisma.jobApplication.count(),
        prisma.job.findMany({
          where: { status: "OPEN" },
          orderBy: { createdAt: "desc" },
          take: 4,
          select: {
            id: true,
            title: true,
            budget: true,
            location: true,
            creator: { select: { name: true } },
          },
        }),
        prisma.user.findMany({
          where: visibleTalent,
          orderBy: { createdAt: "desc" },
          take: 10,
          select: {
            id: true,
            name: true,
            location: true,
            bio: true,
            skills: true,
          },
        }),
      ]);

  let filteredTalent: typeof talent = [];

  if (process.env.SPAM_FILTER_ENABLED === "true" && talent.length > 0) {
    try {
      const results = await classifyTalentProfilesCached(
        talent.map(({ id, bio, skills }) => ({
          id,
          bio,
          skills,
        }))
      );

      const safeIds = new Set(
        results
          .filter((result) => result.classification === "NOT_SPAM")
          .map((result) => result.id)
      );

      filteredTalent = talent
        .filter((person) => safeIds.has(person.id))
        .slice(0, 3);

    } catch {
      console.error("Homepage AI spam filtering failed.");
    }
  }

    return {
      stats: [
        { label: "Talent profiles", value: talentCount },
        { label: "Open jobs", value: jobCount },
        { label: "Active projects", value: projectCount },
        { label: "Applications sent", value: applicationCount },
      ],
      jobs: jobs.map(({ creator, ...job }) => ({ ...job, postedBy: creator.name })),
      talent: filteredTalent,
    };
  } catch (error) {
    console.error("Failed to load homepage data:", error);
    return null;
  }
}

export type HomeData = NonNullable<Awaited<ReturnType<typeof getHomeData>>>;
