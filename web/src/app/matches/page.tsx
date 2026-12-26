import Link from "next/link";
import { redirect } from "next/navigation";

import { JobCard } from "@/components/dashboard/JobCard";
import { MarketplaceHeader } from "@/components/layout/MarketplaceHeader";
import { AutoFindMatches } from "@/components/matching/AutoFindMatches";
import { MatchingPanel } from "@/components/matching/MatchingPanel";
import { MatchNote } from "@/components/matching/MatchNote";
import { getMatchingAiModel } from "@/lib/ai/model";
import { getCurrentUser } from "@/lib/auth";
import { getJobMatches, MIN_SCORE } from "@/lib/matching";

// Reading a CV or scoring many jobs can take a while.
export const maxDuration = 60;

type MatchedJob = Awaited<ReturnType<typeof getJobMatches>>["best"][number];

function JobGrid({ jobs }: { jobs: MatchedJob[] }) {
  return (
    <div className="grid md:grid-cols-2 gap-5">
      {jobs.map((job) => (
        <JobCard
          key={job.id}
          job={job}
          applied={job.applied}
          note={
            job.match &&
            job.match.score >= MIN_SCORE && <MatchNote match={job.match} />
          }
        />
      ))}
    </div>
  );
}

export default async function MatchesPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const ai = getMatchingAiModel();
  const { profile, isAiMatched, best, others, toScore, hasDetails } =
    await getJobMatches(user);

  const isOn = Boolean(profile?.lastMatchedAt);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
      <MarketplaceHeader
        title="Jobs for you"
        description={
          ai
            ? "All open jobs, with the ones that fit your CV and profile first."
            : "All open jobs, with the ones that fit your profile first."
        }
      />

      {(ai || profile) && (
        <div className="mt-8">
          <MatchingPanel
            aiAvailable={Boolean(ai)}
            hasSavedData={Boolean(profile)}
            mayBeReviewed={ai?.mayBeReviewed ?? true}
            isOn={isOn}
            hasDetails={hasDetails}
            cv={
              profile?.cvUploadedAt
                ? {
                    fileName: profile.cvFileName ?? "CV",
                    summary: profile.cvSummary ?? "",
                    skills: profile.cvSkills,
                  }
                : null
            }
          />
        </div>
      )}

      <section className="mt-10">
        <h2 className="mb-5 font-display text-xl text-ink">
          {isAiMatched
            ? "Your best matches"
            : best.length > 0
              ? "Jobs that share your skills"
              : "Your matches"}
        </h2>

        {ai && isOn && hasDetails && toScore.length > 0 && (
          <AutoFindMatches />
        )}

        {best.length > 0 ? (
          <JobGrid jobs={best} />
        ) : (
          <div className="rounded-2xl border border-line bg-bg-raised px-6 py-10 text-center">
            <p className="text-sm text-ink-muted">
              {!hasDetails
                ? ai
                  ? "Add skills to your profile or upload your CV first."
                  : "Add skills to your profile."
                : ai && isOn
                  ? "None of the open jobs fit your profile well right now. New jobs are checked when you come back."
                  : "No matches yet."}
            </p>

            {!hasDetails && (
              <Link
                href="/profile/edit"
                className="mt-4 inline-block text-sm font-medium text-emerald-700 hover:text-emerald-900"
              >
                Edit profile
              </Link>
            )}
          </div>
        )}
      </section>

      {others.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-5 font-display text-xl text-ink">Other open jobs</h2>
          <JobGrid jobs={others} />
        </section>
      )}
    </main>
  );
}
