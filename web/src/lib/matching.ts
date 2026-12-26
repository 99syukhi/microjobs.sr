import { createHash } from "crypto";

import type { MatchProfile, User } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { normalizeSkill } from "@/lib/skills";
import { getMatchingAiModel } from "@/lib/ai/model";

/** Change this when the scoring rules change, so old scores are replaced. */
const SCORING_VERSION = 1;

/** Only the newest open jobs are scored by the AI, to limit its use. */
const MAX_SCORED_JOBS = 60;

/** Jobs scored lower than this are listed under "Other open jobs". */
export const MIN_SCORE = 40;

type MatchUser = Pick<User, "id" | "skills" | "bio" | "location">;

/** Everything the AI is told about a person. Name and email are never included. */
export function buildCandidate(
  user: MatchUser,
  profile: MatchProfile | null
) {
  return {
    skills: user.skills,
    bio: user.bio,
    location: user.location,
    cv: profile?.cvUploadedAt
      ? {
          summary: profile.cvSummary,
          skills: profile.cvSkills,
          experience: profile.cvExperience,
          education: profile.cvEducation,
          languages: profile.cvLanguages,
        }
      : null,
  };
}

/**
 * All open jobs from other people, best first. Jobs the AI has scored for the
 * current profile come first; the rest are ordered by how many skills overlap.
 * Jobs the user already applied to are included and marked as applied.
 */
export async function getJobMatches(user: MatchUser) {
  const matchingAvailable = getMatchingAiModel() !== null;
  const profile = await prisma.matchProfile.findUnique({
    where: { userId: user.id },
  });

  const matchingProfile = matchingAvailable ? profile : null;
  const candidate = buildCandidate(user, matchingProfile);

  const ownSkills = new Set(
    [...user.skills, ...(matchingProfile?.cvSkills ?? [])].map(normalizeSkill)
  );

  // Profile and CV skills count together, so copying a skill from the CV to the
  // profile does not make the AI score everything again.
  const fingerprint = createHash("sha256")
    .update(
      JSON.stringify([
        SCORING_VERSION,
        process.env.AI_MODEL ?? null,
        [...ownSkills].sort(),
        { ...candidate, skills: null, cv: { ...candidate.cv, skills: null } },
      ])
    )
    .digest("hex");

  const jobs = await prisma.job.findMany({
    where: {
      status: "OPEN",
      creatorId: { not: user.id },
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      budget: true,
      location: true,
      skills: true,
      creator: { select: { name: true } },
      applications: { where: { userId: user.id }, select: { id: true } },
      matches: {
        where: { userId: user.id, fingerprint },
        select: {
          score: true,
          reasonEn: true,
          reasonNl: true,
          matchedSkills: true,
          missingSkills: true,
        },
      },
    },
  });

  const ranked = jobs
    .map(({ matches, creator, applications, ...job }, index) => ({
      ...job,
      company: creator.name,
      applied: applications.length > 0,
      needsScore:
        matchingAvailable &&
        matches.length === 0 &&
        index < MAX_SCORED_JOBS,
      match: matchingAvailable ? (matches[0] ?? null) : null,
      overlap: job.skills.filter((skill) => ownSkills.has(normalizeSkill(skill)))
        .length,
    }))
    .sort(
      (a, b) =>
        (b.match?.score ?? -1) - (a.match?.score ?? -1) ||
        b.overlap - a.overlap
    );

  const matched = ranked.filter(
    (job) => job.match && job.match.score >= MIN_SCORE
  );

  // Before the AI has run, jobs with shared skills are the best guess.
  const best =
    matched.length > 0
      ? matched
      : ranked.filter((job) => !job.match && job.overlap > 0);

  return {
    profile,
    candidate,
    fingerprint,
    /** True when "best" comes from the AI instead of shared skills. */
    isAiMatched: matched.length > 0,
    /** Shown first on /matches and, the top ones, on the dashboard. */
    best,
    others: ranked
      .filter((job) => !best.includes(job))
      .sort((a, b) => b.overlap - a.overlap),
    toScore: ranked.filter((job) => job.needsScore),
    hasDetails: Boolean(
      user.skills.length || user.bio || matchingProfile?.cvUploadedAt
    ),
  };
}
