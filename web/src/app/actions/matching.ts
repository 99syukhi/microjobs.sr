"use server";

import { revalidatePath } from "next/cache";

import { getCvText, readCv } from "@/lib/ai/cv";
import { getMatchingAiModel } from "@/lib/ai/model";
import { scoreJobs } from "@/lib/ai/scoreJobs";
import { consumeAiQuota } from "@/lib/ai/usage";
import { getCurrentUser } from "@/lib/auth";
import { getJobMatches } from "@/lib/matching";
import { prisma } from "@/lib/prisma";

type MatchingResult =
  | { success: true }
  | { success: false; error: string };

const MAX_CV_SIZE = 3 * 1024 * 1024;

// Small batches keep each AI answer short enough to finish in time. Jobs beyond
// MAX_BATCHES are scored on the next visit.
const BATCH_SIZE = 10;
const MAX_BATCHES = 3;

const NOT_CONFIGURED = "AI matching is not available right now.";
const LIMIT_REACHED =
  "You have reached today's AI limit. Please try again tomorrow.";

function fail(error: string): MatchingResult {
  return { success: false, error };
}

function refreshPages() {
  revalidatePath("/matches");
  revalidatePath("/dashboard");
}

async function getActiveUser() {
  const user = await getCurrentUser();
  return user?.isActive ? user : null;
}

export async function uploadCv(formData: FormData): Promise<MatchingResult> {
  const user = await getActiveUser();

  if (!user) {
    return fail("You must be logged in.");
  }

  const ai = getMatchingAiModel();

  if (!ai) {
    return fail(NOT_CONFIGURED);
  }

  const file = formData.get("cv");

  if (!(file instanceof File) || file.size === 0) {
    return fail("Please choose a PDF file.");
  }

  if (file.size > MAX_CV_SIZE) {
    return fail("Your CV must be 3 MB or smaller.");
  }

  const pdf = new Uint8Array(await file.arrayBuffer());

  if (new TextDecoder().decode(pdf.subarray(0, 5)) !== "%PDF-") {
    return fail("Please choose a PDF file.");
  }

  const text = await getCvText(pdf).catch(() => null);

  if (text === null) {
    return fail("We could not open this PDF. Use a normal CV of up to 15 pages.");
  }

  if (!text) {
    return fail("This PDF has no readable text. Scans and photos do not work.");
  }

  if (!(await consumeAiQuota(user.id, "cv"))) {
    return fail(LIMIT_REACHED);
  }

  try {
    const cv = await readCv(ai, text);

    if (!cv) {
      return fail("This file does not look like a CV.");
    }

    const data = {
      ...cv,
      cvFileName: file.name.slice(0, 120),
      cvUploadedAt: new Date(),
    };

    await prisma.matchProfile.upsert({
      where: { userId: user.id },
      create: { userId: user.id, ...data },
      update: data,
    });
  } catch (error) {
    console.error("Failed to read CV:", error instanceof Error ? error.message : error);
    return fail("We could not read your CV. Please try again.");
  }

  return { success: true };
}

/** Scores the open jobs that have no up-to-date score for this user yet. */
export async function findMatches(): Promise<MatchingResult> {
  const user = await getActiveUser();

  if (!user) {
    return fail("You must be logged in.");
  }

  const ai = getMatchingAiModel();

  if (!ai) {
    return fail(NOT_CONFIGURED);
  }

  const { candidate, fingerprint, toScore, hasDetails } =
    await getJobMatches(user);

  if (!hasDetails) {
    return fail("Add skills to your profile or upload your CV first.");
  }

  if (toScore.length > 0 && !(await consumeAiQuota(user.id, "match"))) {
    return fail(LIMIT_REACHED);
  }

  try {
    // Having a match profile means the user has turned matching on.
    await prisma.matchProfile.upsert({
      where: { userId: user.id },
      create: { userId: user.id },
      update: {},
    });

    const batches = [];

    for (let i = 0; i < MAX_BATCHES; i++) {
      const jobs = toScore.slice(i * BATCH_SIZE, (i + 1) * BATCH_SIZE);
      if (jobs.length > 0) batches.push(scoreJobs(ai, candidate, jobs));
    }

    // Keep the batches that worked. Failed ones are tried again on the next visit.
    const results = await Promise.allSettled(batches);
    const scores = results.flatMap((result) =>
      result.status === "fulfilled" ? result.value : []
    );
    const failed = results.find((result) => result.status === "rejected");

    if (failed && scores.length === 0) {
      throw failed.reason;
    }

    await prisma.$transaction(async (tx) => {
      const { count } = await tx.matchProfile.updateMany({
        where: { userId: user.id },
        data: { lastMatchedAt: new Date() },
      });

      // The user deleted their matching data while the AI was working.
      if (count === 0) {
        return;
      }

      await tx.jobMatch.deleteMany({
        where: {
          userId: user.id,
          jobId: { in: scores.map((score) => score.jobId) },
        },
      });

      await tx.jobMatch.createMany({
        data: scores.map((score) => ({
          ...score,
          userId: user.id,
          fingerprint,
        })),
        skipDuplicates: true,
      });
    });
  } catch (error) {
    console.error("Failed to match jobs:", error instanceof Error ? error.message : error);
    return fail("We could not find matches right now. Please try again.");
  }

  refreshPages();
  return { success: true };
}

/** Deletes the CV data and all scores, which also turns matching off. */
export async function deleteMatchingData(): Promise<MatchingResult> {
  const user = await getCurrentUser();

  if (!user) {
    return fail("You must be logged in.");
  }

  await prisma.$transaction([
    prisma.matchProfile.deleteMany({ where: { userId: user.id } }),
    prisma.jobMatch.deleteMany({ where: { userId: user.id } }),
  ]);

  refreshPages();
  return { success: true };
}
