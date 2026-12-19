import { createHash } from "node:crypto";
import { classifyTalentProfiles } from "./spam-filter.ts";

type TalentProfile =
  Parameters<typeof classifyTalentProfiles>[0][number];

type SpamResult =
  Awaited<ReturnType<typeof classifyTalentProfiles>>[number];

type CacheEntry = {
  result: SpamResult;
  expiresAt: number;
};

const CACHE_TTL = 30 * 60 * 1000;
const MAX_CACHE_SIZE = 500;
const PROMPT_VERSION = "v3";

const spamCache = new Map<string, CacheEntry>();

function createCacheKey(profile: TalentProfile): string {
  const content = JSON.stringify({
    id: profile.id,
    bio: profile.bio,
    skills: profile.skills,
    provider: process.env.AI_PROVIDER,
    model: process.env.SPAM_AI_MODEL,
    promptVersion: PROMPT_VERSION,
  });

  return createHash("sha256")
    .update(content)
    .digest("hex");
}

export async function classifyTalentProfilesCached(
  profiles: TalentProfile[]
): Promise<SpamResult[]> {
  const results = new Map<TalentProfile["id"], SpamResult>();
  const uncachedProfiles: TalentProfile[] = [];

  for (const profile of profiles) {
    const key = createCacheKey(profile);
    const cached = spamCache.get(key);

    if (cached && cached.expiresAt > Date.now()) {
      results.set(profile.id, cached.result);

      console.log(`[Spam Cache] HIT: ${profile.id}`);
    } else {
      spamCache.delete(key);
      uncachedProfiles.push(profile);

      console.log(`[Spam Cache] MISS: ${profile.id}`);
    }
  }

  if (uncachedProfiles.length > 0) {
    const newResults =
      await classifyTalentProfiles(uncachedProfiles);

    for (const result of newResults) {
      const profile = uncachedProfiles.find(
        (p) => p.id === result.id
      );

      if (!profile) continue;

      const key = createCacheKey(profile);

      if (spamCache.size >= MAX_CACHE_SIZE) {
        const oldestKey = spamCache.keys().next().value;

        if (oldestKey !== undefined) {
          spamCache.delete(oldestKey);
        }
      }

      spamCache.set(key, {
        result,
        expiresAt: Date.now() + CACHE_TTL,
      });

      results.set(result.id, result);
    }
  }

  return profiles.map((profile) => {
    const result = results.get(profile.id);

    if (!result) {
      throw new Error("Missing spam classification");
    }

    return result;
  });
}