import Link from "next/link";
import { Search, Users, X } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { TalentCard } from "@/components/talent/TalentCard";
import { TalentHeader } from "@/components/layout/TalentHeader";
import { classifyTalentProfilesCached } from "@/lib/ai/spam-cache";
import { SpamFilterToggle } from "@/components/talent/SpamFilterToggle";

interface TalentPageProps {
  searchParams: Promise<{
    q?: string;
    skill?: string;
    spam?: string;
  }>;
}

export default async function TalentPage({
  searchParams,
}: TalentPageProps) {
  const params = await searchParams;

  const query = params.q?.trim() || "";
  const selectedSkill = params.skill?.trim() || "";

  const spamFilterAvailable =
  process.env.SPAM_FILTER_ENABLED === "true";

  const spamFilterEnabled =
  spamFilterAvailable && params.spam === "on";

  function talentHref(
    searchQuery = "",
    skill = ""
  ) {
    const urlParams = new URLSearchParams();

  if (searchQuery) {
    urlParams.set("q", searchQuery);
  }

  if (skill) {
    urlParams.set("skill", skill);
  }

  if (spamFilterEnabled) {
    urlParams.set("spam", "on");
  }

  const search = urlParams.toString();

  return search ? `/talent?${search}` : "/talent";
}

  const allTalent = await prisma.user.findMany({
    where: {
      isActive: true,
      skills: {
        isEmpty: false,
      },
    },
    select: {
      id: true,
      bio: true,
      skills: true,
    },
  });

  const matchingSkills = Array.from(
    new Set(allTalent.flatMap((person) => person.skills))
  ).filter(
    (skill) => skill.toLowerCase() === query.toLowerCase()
  );

  const rawTalent = await prisma.user.findMany({
    where: {
      isActive: true,
      skills: {
        isEmpty: false,
      },

      ...(query
        ? {
            OR: [
              {
                name: {
                  contains: query,
                  mode: "insensitive",
                },
              },
              {
                bio: {
                  contains: query,
                  mode: "insensitive",
                },
              },
              {
                location: {
                  contains: query,
                  mode: "insensitive",
                },
              },
              {
                skills: {
                  hasSome: matchingSkills,
                },
              },
            ],
          }
        : {}),

      ...(selectedSkill
        ? {
            skills: {
              has: selectedSkill,
            },
          }
        : {}),
    },

    orderBy: {
      createdAt: "desc",
    },

    select: {
      id: true,
      name: true,
      location: true,
      bio: true,
      skills: true,
    },
  });


// Get skills from the currently available network.
let spamIds = new Set<string | number>();
let spamFilterError: string | null = null;

if (spamFilterEnabled) {
  try {
    if (allTalent.length > 20) {
      throw new Error("Demo profile limit exceeded.");
    }

    const detectedSpamIds = new Set<string | number>();

    const BATCH_SIZE = 10;

    for (
      let i = 0;
      i < allTalent.length;
      i += BATCH_SIZE
    ) {
      const batch = allTalent.slice(
        i,
        i + BATCH_SIZE
      );

      const results =
        await classifyTalentProfilesCached(batch);

      for (const result of results) {
        if (result.classification === "SPAM") {
          detectedSpamIds.add(result.id);
        }
      }
    }

    spamIds = detectedSpamIds;

  } catch {
    spamFilterError =
      "AI Spam Filter is temporarily unavailable. Original results are displayed.";

    console.error("AI Spam Filter failed.");
  }
}

const talent = rawTalent.filter(
  (person) => !spamIds.has(person.id)
);

const filteredCount =
  rawTalent.length - talent.length;

const visibleNetwork = allTalent.filter(
  (person) => !spamIds.has(person.id)
);

const popularSkills = Array.from(
  new Set(
    visibleNetwork.flatMap((person) => person.skills)
  )
).slice(0, 8);


  const hasFilters = Boolean(query || selectedSkill);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
      {/* Header */}
      <TalentHeader />

      {/* Search */}
      <section className="mt-10">
        <form
          action="/talent"
          method="GET"
          className="
            flex
            items-center
            gap-3
            h-13
            rounded-2xl
            border
            border-line
            bg-white
            px-5
            shadow-sm
            focus-within:border-emerald-500
            focus-within:ring-4
            focus-within:ring-emerald-50
            transition
          "
        >
          <Search
            size={19}
            className="text-ink-faint shrink-0"
          />

          <input
            type="text"
            name="q"
            defaultValue={query}
            placeholder="Search people, skills, or locations..."
            className="
              w-full
              bg-transparent
              text-sm
              text-ink
              outline-none
              placeholder:text-ink-faint
            "
          />

          {selectedSkill && (
            <input
              type="hidden"
              name="skill"
              value={selectedSkill}
            />
          )}

          {spamFilterEnabled && (
            <input
              type="hidden"
              name="spam"
              value="on"
            />
          )}

          <button
            type="submit"
            className="
              hidden
              sm:inline-flex
              h-9
              items-center
              rounded-lg
              bg-emerald-800
              px-4
              text-sm
              font-medium
              text-white
              hover:bg-emerald-900
              transition
            "
          >
            Search
          </button>
        </form>
      </section>

      {/* Active filters */}
      {hasFilters && (
        <div className="flex flex-wrap items-center gap-2 mt-4">
          <span className="text-xs text-ink-faint">
            Filtering by
          </span>

          {query && (
            <span
              className="
                inline-flex
                items-center
                gap-1.5
                rounded-full
                bg-emerald-50
                px-3
                py-1.5
                text-xs
                font-medium
                text-emerald-800
              "
            >
              “{query}”
            </span>
          )}

          {selectedSkill && (
            <span
              className="
                inline-flex
                items-center
                gap-1.5
                rounded-full
                bg-emerald-50
                px-3
                py-1.5
                text-xs
                font-medium
                text-emerald-800
              "
            >
              {selectedSkill}
            </span>
          )}

          <Link
            href={talentHref()}
            prefetch={false}
            className="
              inline-flex
              items-center
              gap-1
              text-xs
              font-medium
              text-ink-muted
              hover:text-emerald-700
              transition
            "
          >
            Clear
            <X size={13} />
          </Link>
        </div>
      )}

      {/* Skill discovery */}
      {popularSkills.length > 0 && (
        <section className="mt-7">
          <div className="flex items-center gap-3 mb-3">
            <p
              className="
                font-mono
                text-xs
                uppercase
                tracking-[0.12em]
                text-ink-faint
              "
            >
              Explore skills
            </p>

            <div className="h-px flex-1 bg-line" />
          </div>

          <div className="flex flex-wrap gap-2">
            {popularSkills.map((skill) => {
              const isSelected = selectedSkill === skill;

              return (
                <Link
                  key={skill}
                  href={talentHref("", isSelected ? "" : skill)}
                  prefetch={false}
                  className={`
                    rounded-full
                    border
                    px-4
                    py-2
                    text-xs
                    font-medium
                    transition-all
                    ${
                      isSelected
                        ? "border-emerald-600 bg-emerald-700 text-white"
                        : "border-line bg-white text-ink-muted hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                    }
                  `}
                >
                  {skill}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* People */}
      <section className="mt-12">
        <div
          className="
            flex
            items-end
            justify-between
            gap-4
            mb-5
          "
        >
          <div>
            <p
              className="
                font-mono
                text-xs
                uppercase
                tracking-[0.12em]
                text-emerald-700
              "
            >
              The community
            </p>

            <h2
              className="
                font-display
                text-2xl
                sm:text-3xl
                text-ink
                mt-2
              "
            >
              {hasFilters
                ? "Matching people"
                : "Skilled people"}
            </h2>
          </div>

          
          <div className="flex flex-col items-end gap-2">

            {spamFilterAvailable && (
              <SpamFilterToggle
                enabled={spamFilterEnabled}
                query={query}
                selectedSkill={selectedSkill}
              />
            )}

            <p className="text-sm text-ink-muted">
              {talent.length}{" "}
              {talent.length === 1 ? "person" : "people"}
            </p>

            {spamFilterEnabled && !spamFilterError && (
              <p className="text-xs text-emerald-700">
                {filteredCount}{" "}
                {filteredCount === 1
                  ? "spam profile filtered"
                  : "spam profiles filtered"}
              </p>
            )}

          </div>

        </div>

        {spamFilterError && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
          >
            {spamFilterError}
          </div>
        )}

        {talent.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-5">
            {talent.map((person) => (
              <TalentCard
                key={person.id}
                talent={person}
              />
            ))}
          </div>
        ) : (
          <div
            className="
              rounded-2xl
              border
              border-line
              bg-bg-raised
              px-6
              py-14
              text-center
            "
          >
            <Users
              size={30}
              className="mx-auto text-emerald-700"
            />

            <h3
              className="
                font-display
                text-xl
                text-ink
                mt-4
              "
            >
              No matching people
            </h3>

            <p
              className="
                text-sm
                text-ink-muted
                mt-2
                max-w-md
                mx-auto
              "
            >
              Try another name, skill, or location.
            </p>

            <Link
              href={talentHref()}
              prefetch={false}
              className="
                inline-flex
                items-center
                mt-5
                text-sm
                font-medium
                text-emerald-700
                hover:text-emerald-900
                transition
              "
            >
              View everyone
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}