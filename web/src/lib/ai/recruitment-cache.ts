import { createHash } from "node:crypto";

import {
  analyzeApplicant,
  type RecruitmentJob,
  type RecruitmentApplicant,
  type RequirementResult,
} from "./recruitment-filter.ts";

const CACHE_TTL = 30 * 60 * 1000;
const MAX_CACHE_SIZE = 500;
const PROMPT_VERSION = "v1";

interface CacheEntry {
  results: RequirementResult[];
  expiresAt: number;
}

const recruitmentCache = new Map<string, CacheEntry>();

// Generate a cache key based on the analysis input.
function createCacheKey(
  jobId: string,
  applicationId: string,
  job: RecruitmentJob,
  applicant: RecruitmentApplicant,
): string {
  const data = JSON.stringify({
    jobId,
    applicationId,
    model: process.env.RECRUITMENT_AI_MODEL,
    promptVersion: PROMPT_VERSION,
    job,
    applicant,
  });

  return createHash("sha256").update(data).digest("hex");
}

export async function analyzeApplicantCached(
  jobId: string,
  applicationId: string,
  job: RecruitmentJob,
  applicant: RecruitmentApplicant,
): Promise<RequirementResult[]> {
  // Validate configuration before accessing cached results.
  if (process.env.RECRUITMENT_FILTER_ENABLED !== "true") {
    throw new Error("Recruitment filter is disabled.");
  }

  if (!process.env.RECRUITMENT_AI_MODEL) {
    throw new Error("Recruitment AI model is missing.");
  }

  const key = createCacheKey(jobId, applicationId, job, applicant);
  const cached = recruitmentCache.get(key);

  // Return valid cached results.
  if (cached && cached.expiresAt > Date.now()) {
    console.log("[Recruitment Cache] HIT:", applicationId);

    return cached.results;
  }

  // Remove the expired cache entry.
  if (cached) {
    recruitmentCache.delete(key);
  }

  console.log("[Recruitment Cache] MISS:", applicationId);

  // Generate a new recruitment analysis.
  const results = await analyzeApplicant(job, applicant);

  // Remove expired cache entries.
  for (const [cacheKey, entry] of recruitmentCache) {
    if (entry.expiresAt <= Date.now()) {
      recruitmentCache.delete(cacheKey);
    }
  }

  // Remove the oldest entry when the cache reaches its limit.
  if (recruitmentCache.size >= MAX_CACHE_SIZE) {
    const oldestKey = recruitmentCache.keys().next().value;

    if (oldestKey !== undefined) {
      recruitmentCache.delete(oldestKey);
    }
  }

  // Store the new analysis results.
  recruitmentCache.set(key, {
    results,
    expiresAt: Date.now() + CACHE_TTL,
  });

  return results;
}