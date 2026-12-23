"use server";

import { createHash } from "crypto";

import { getAiModel } from "@/lib/ai/model";
import { scoreApplicants } from "@/lib/ai/scoreApplicants";
import { consumeAiQuota } from "@/lib/ai/usage";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** Change this when the scoring rules change, so old scores are replaced. */
const SCORING_VERSION = 1;

export type RankApplicantsResult =
  | { success: true; scores: Record<string, number> }
  | { success: false; error: string };

function fail(error: string): RankApplicantsResult {
  return { success: false, error };
}

/**
 * Scores every applicant of a job from 0 to 100 for the job owner. Saved scores
 * are reused while the job and the applicant stay the same; only new or changed
 * applicants are sent to the AI. `force` scores everyone again.
 */
export async function rankApplicants(
  jobId: string,
  force = false
): Promise<RankApplicantsResult> {
  const user = await getCurrentUser();

  if (!user?.isActive) {
    return fail("You must be logged in.");
  }

  const job = await prisma.job.findUnique({
    where: { id: jobId },
    select: {
      creatorId: true,
      title: true,
      description: true,
      budget: true,
      location: true,
      skills: true,
    },
  });

  if (!job || job.creatorId !== user.id) {
    return fail("You can only rank applicants of your own jobs.");
  }

  const applications = await prisma.jobApplication.findMany({
    where: { jobId },
    select: {
      id: true,
      message: true,
      match: { select: { score: true, fingerprint: true } },
      user: {
        select: {
          skills: true,
          bio: true,
          location: true,
          matchProfile: true,
        },
      },
    },
  });

  const jobPart = JSON.stringify([
    SCORING_VERSION,
    job.title,
    job.description,
    job.budget,
    job.location,
    job.skills,
  ]);

  const items = applications.map((application) => {
    const { user: person, message } = application;
    const cv = person.matchProfile?.cvUploadedAt
      ? {
          summary: person.matchProfile.cvSummary,
          skills: person.matchProfile.cvSkills,
          experience: person.matchProfile.cvExperience,
          education: person.matchProfile.cvEducation,
          languages: person.matchProfile.cvLanguages,
        }
      : null;

    const applicant = {
      id: application.id,
      skills: person.skills,
      bio: person.bio,
      location: person.location,
      message,
      cv,
    };

    const fingerprint = createHash("sha256")
      .update(jobPart + JSON.stringify(applicant))
      .digest("hex");

    return { applicant, fingerprint, saved: application.match };
  });

  const scores: Record<string, number> = {};
  const todo = items.filter(({ applicant, fingerprint, saved }) => {
    if (!force && saved?.fingerprint === fingerprint) {
      scores[applicant.id] = saved.score;
      return false;
    }

    return true;
  });

  // Everything is already scored: no AI request, no quota used.
  if (todo.length === 0) {
    return { success: true, scores };
  }

  const ai = getAiModel();

  if (!ai) {
    return fail("AI matching is not available right now.");
  }

  if (!(await consumeAiQuota(user.id, "applicants"))) {
    return fail("You have reached today's AI limit. Please try again tomorrow.");
  }

  let scored: Map<string, number>;

  try {
    scored = await scoreApplicants(
      ai,
      job,
      todo.map(({ applicant }) => applicant)
    );
  } catch (error) {
    console.error("Failed to score applicants:", error);
    return fail("The AI could not rank the applicants. Please try again.");
  }

  for (const { applicant, fingerprint } of todo) {
    const score = scored.get(applicant.id);

    if (score === undefined) {
      continue;
    }

    scores[applicant.id] = score;

    await prisma.applicationMatch.upsert({
      where: { applicationId: applicant.id },
      create: { applicationId: applicant.id, score, fingerprint },
      update: { score, fingerprint },
    });
  }

  return { success: true, scores };
}
