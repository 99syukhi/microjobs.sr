"use server";

import { analyzeApplicantCached } from "@/lib/ai/recruitment-cache";
import type { RequirementResult } from "@/lib/ai/recruitment-filter";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const MAX_DEMO_APPLICANTS = 10;
const BATCH_SIZE = 2;

export async function analyzeRecruitmentApplications(
  jobId: string,
): Promise<
  | {
      ok: true;
      skills: string[];
      results: Record<string, RequirementResult[] | null>;
    }
  | {
      ok: false;
      error: string;
    }
> {
  // Check whether the recruitment filter is enabled.
  if (process.env.RECRUITMENT_FILTER_ENABLED !== "true") {
    return {
      ok: false,
      error: "AI Recruitment Filter is disabled.",
    };
  }

  // Verify user authentication.
  const user = await getCurrentUser();

  if (!user) {
    return {
      ok: false,
      error: "Unauthorized.",
    };
  }

  // Verify job ownership.
  const job = await prisma.job.findFirst({
    where: {
      id: jobId,
      creatorId: user.id,
    },
    select: {
      id: true,
      title: true,
      description: true,
      skills: true,
    },
  });

  if (!job) {
    return {
      ok: false,
      error: "Job not found or access denied.",
    };
  }

  // Remove empty and duplicate skill requirements.
  const skills = [
    ...new Set(job.skills.map((skill) => skill.trim()).filter(Boolean)),
  ];

  if (skills.length === 0) {
    return {
      ok: false,
      error: "This job has no listed skills to analyze.",
    };
  }

  // Retrieve applications and detect whether the demo limit is exceeded.
  const applications = await prisma.jobApplication.findMany({
    where: { jobId },
    orderBy: { createdAt: "desc" },
    take: MAX_DEMO_APPLICANTS + 1,
    select: {
      id: true,
      message: true,
      user: {
        select: {
          bio: true,
          skills: true,
        },
      },
    },
  });

  if (applications.length > MAX_DEMO_APPLICANTS) {
    return {
      ok: false,
      error: `The current recruitment demo supports up to ${MAX_DEMO_APPLICANTS} applicants per job.`,
    };
  }

  const results: Record<string, RequirementResult[] | null> = {};

  // Analyze applications in batches.
  for (let i = 0; i < applications.length; i += BATCH_SIZE) {
    const batch = applications.slice(i, i + BATCH_SIZE);

    await Promise.all(
      batch.map(async (application) => {
        try {
          results[application.id] = await analyzeApplicantCached(
            job.id,
            application.id,
            {
              title: job.title,
              description: job.description,
              skills,
            },
            {
              bio: application.user.bio,
              skills: application.user.skills,
              message: application.message,
            },
          );
        } catch {
          console.error(
            "Recruitment analysis failed:",
            application.id,
          );

          results[application.id] = null;
        }
      }),
    );
  }

  return {
    ok: true,
    skills,
    results,
  };
}