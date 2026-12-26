"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import { ChevronDown, LoaderCircle, Sparkles } from "lucide-react";

import { analyzeRecruitmentApplications } from "@/app/actions/recruitment";
import type { RequirementResult } from "@/lib/ai/recruitment-filter";

const PAGE_SIZE = 5;

type RecruitmentResults = Record<string, RequirementResult[] | null>;

interface RecruitmentContextValue {
  active: boolean;
  selectedSkill: string;
  results: RecruitmentResults;
}

interface RecruitmentFilterPanelProps {
  jobId: string;
  count: number;
  applicationIds: string[];
  enabled: boolean;
  children: ReactNode;
}

interface RecruitmentApplicantRowProps {
  applicationId: string;
  children: ReactNode;
  visible?: boolean;
}

interface RecruitmentApplicantListProps {
  items: {
    applicationId: string;
    content: ReactNode;
  }[];
}

const RecruitmentContext = createContext<RecruitmentContextValue>({
  active: false,
  selectedSkill: "",
  results: {},
});

// Check whether an applicant matches the selected skill.
// Keep applicants with unavailable analyses visible.
function matchesDocumentedSkill(
  analysis: RequirementResult[] | null | undefined,
  selectedSkill: string,
): boolean {
  if (!selectedSkill || !analysis) {
    return true;
  }

  return analysis.some(
    (result) =>
      result.skill === selectedSkill &&
      result.status === "DOCUMENTED",
  );
}

// Count documented skill requirements.
function getDocumentedCount(
  analysis: RequirementResult[] | null | undefined,
): number {
  return (
    analysis?.filter((result) => result.status === "DOCUMENTED")
      .length ?? 0
  );
}

// Calculate documented skill coverage.
function getSkillMatch(
  analysis: RequirementResult[] | null | undefined,
): number | null {
  if (!analysis || analysis.length === 0) {
    return null;
  }

  return (getDocumentedCount(analysis) / analysis.length) * 100;
}

// Recruitment filter controls.
export function RecruitmentFilterPanel({
  jobId,
  count,
  applicationIds,
  enabled,
  children,
}: RecruitmentFilterPanelProps) {
  const [active, setActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [selectedSkill, setSelectedSkill] = useState("");
  const [results, setResults] = useState<RecruitmentResults>({});

  const visibleCount = applicationIds.filter(
    (id) =>
      !active || matchesDocumentedSkill(results[id], selectedSkill),
  ).length;

  async function toggleFilter() {
    if (active) {
      setActive(false);
      setSelectedSkill("");
      setError("");
      setResults({});

      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await analyzeRecruitmentApplications(jobId);

      if (!response.ok) {
        setError(response.error);
        return;
      }

      setResults(response.results);
      setSkills(response.skills);
      setActive(true);
    } catch {
      setError("AI Recruitment Filter is temporarily unavailable.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <RecruitmentContext.Provider
      value={{ active, selectedSkill, results }}
    >
      {/* Filter header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-xl text-ink">
          {`Applications (${count})`}
        </h2>

        {enabled && count > 0 && (
          <div className="flex items-center gap-3">
            <div className="grid grid-cols-[16px_1fr] items-center gap-x-2">
              <Sparkles
                size={16}
                aria-hidden="true"
                className="text-emerald-700"
              />

              <p className="text-sm font-medium">
                AI Recruitment Filter
              </p>

              <p className="col-start-2 mt-0.5 text-xs text-ink-muted">
                Find applicants by skill match.
              </p>
            </div>

            {/* Toggle switch */}
            <button
              type="button"
              role="switch"
              aria-label="AI Recruitment Filter"
              aria-checked={active}
              aria-busy={loading}
              disabled={loading}
              onClick={toggleFilter}
              className={`relative h-7 w-12 cursor-pointer rounded-full transition-all duration-200 ease-in-out hover:brightness-95 active:scale-95 disabled:cursor-wait disabled:opacity-60 ${
                active ? "bg-emerald-700" : "bg-gray-300"
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute left-0 top-1 h-5 w-5 rounded-full bg-white transition-transform ${
                  active ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>

            <span className="text-sm">
              {active ? "ON" : "OFF"}
            </span>
          </div>
        )}
      </div>

      {/* Loading indicator */}
      {loading && (
        <div
          role="status"
          className="mt-4 flex items-center gap-2 text-sm text-emerald-700"
        >
          <LoaderCircle
            size={16}
            aria-hidden="true"
            className="animate-spin"
          />

          Analyzing applications...
        </div>
      )}

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800"
        >
          {error}
        </div>
      )}

      {/* Skill filter */}
      {active && (
        <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
          <label
            htmlFor="recruitment-skill"
            className="block text-sm font-medium text-emerald-800"
          >
            Filter by documented skill
          </label>

          <div className="relative mt-2">
            <select
              id="recruitment-skill"
              value={selectedSkill}
              onChange={(event) =>
                setSelectedSkill(event.target.value)
              }
              className="w-full cursor-pointer appearance-none rounded-[10px] focus:rounded-[10px] border border-gray-200 bg-white py-2.5 pl-4 pr-12 text-sm transition-[border-color,box-shadow] duration-200 ease-in-out hover:border-emerald-300 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            >
              <option value="">All applicants</option>

              {skills.map((skill) => (
                <option key={skill} value={skill} data-no-translate>
                  {skill}
                </option>
              ))}
            </select>

            <ChevronDown
              size={17}
              aria-hidden="true"
              className="recruitment-skill-chevron pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-muted"
            />
          </div>

          <p className="mt-2 text-xs text-emerald-800">
            AI identifies documented skills, not verified
            competence. Review applications before making
            a decision.
          </p>

          {selectedSkill && (
            <p className="mt-2 text-xs text-emerald-800">
              Showing applicants with documented evidence
              for this skill. Unavailable analyses remain
              visible. Select All applicants to clear the filter.
            </p>
          )}
        </div>
      )}

      {/* Filter results */}
      {active && (
        <div className="mt-3">
          <p className="text-sm text-ink-muted">
            {`Showing ${visibleCount} of ${count} applicants`}
          </p>

          {visibleCount === 0 && (
            <div className="mt-4 rounded-xl border border-gray-200 p-6 text-center">
              <p className="font-medium text-ink">
                No matching applicants
              </p>

              <p className="mt-1 text-sm text-ink-muted">
                No applicants have documented evidence
                for the selected skill.
              </p>

              <button
                type="button"
                onClick={() => setSelectedSkill("")}
                className="mt-3 text-sm font-medium text-emerald-700"
              >
                Clear filter
              </button>
            </div>
          )}
        </div>
      )}

      {children}
    </RecruitmentContext.Provider>
  );
}

// Individual applicant and AI analysis.
export function RecruitmentApplicantRow({
  applicationId,
  children,
  visible = true,
}: RecruitmentApplicantRowProps) {
  const { active, selectedSkill, results } =
    useContext(RecruitmentContext);

  const analysis = results[applicationId];

  if (active && !matchesDocumentedSkill(analysis, selectedSkill)) {
    return null;
  }

  const documentedCount = getDocumentedCount(analysis);
  const matchPercentage = getSkillMatch(analysis);

  return (
    <li
      className={`recruitment-applicant-row ${
        visible ? "" : "is-collapsed"
      }`}
      inert={!visible}
      aria-hidden={!visible}
    >
      <div className="min-h-0 overflow-hidden">
        <div className="recruitment-applicant-body py-5">
          {children}

          {/* Recruitment analysis */}
          {active && (
            <details className="recruitment-analysis group mt-4 rounded-xl border border-emerald-100 bg-emerald-50/50">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl p-4 transition-colors duration-200 hover:bg-emerald-50 [&::-webkit-details-marker]:hidden">
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles
                      size={16}
                      aria-hidden="true"
                      className="text-emerald-700"
                    />

                    <h4 className="text-sm font-medium text-emerald-800">
                      AI Recruitment Analysis
                    </h4>
                  </div>

                  <p className="mt-1 text-xs text-ink-muted">
                    {analysis
                      ? `${documentedCount} of ${analysis.length} required skills documented`
                      : "Analysis unavailable"}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-4">
                  {matchPercentage !== null && (
                    <div className="text-right">
                      <p className="text-xl font-semibold text-emerald-800">
                        {Math.round(matchPercentage)}%
                      </p>

                      <p className="text-xs text-ink-muted">
                        Skill Match
                      </p>
                    </div>
                  )}

                  <ChevronDown
                    size={18}
                    aria-hidden="true"
                    className="shrink-0 text-emerald-700 transition-transform duration-[400ms] ease-in-out group-open:rotate-180 motion-reduce:transition-none"
                  />
                </div>
              </summary>

              {/* Analysis details */}
              <div className="recruitment-analysis-content space-y-3 border-t border-emerald-100 p-4">
                {!analysis ? (
                  <p className="text-sm text-amber-700">
                    Analysis unavailable. Please review this
                    applicant manually.
                  </p>
                ) : (
                  analysis.map((result) => (
                    <div key={result.skill}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-medium" data-no-translate>
                          {result.skill}
                        </span>

                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            result.status === "DOCUMENTED"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {result.status === "DOCUMENTED"
                            ? "Documented"
                            : "Not documented"}
                        </span>
                      </div>

                      {result.evidence && (
                        <p className="mt-1 text-xs text-ink-muted">
                          <span>Evidence:</span>{" "}
                          <span data-no-translate>{result.evidence}</span>
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </details>
          )}
        </div>
      </div>
    </li>
  );
}

// Applicant list with filtering and pagination.
export function RecruitmentApplicantList({
  items,
}: RecruitmentApplicantListProps) {
  const { active, selectedSkill, results } =
    useContext(RecruitmentContext);

  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);

  const sortedItems = [...items];

  // Sort by documented skill coverage when the filter is active.
  if (active) {
    sortedItems.sort((a, b) => {
      const scoreA = getSkillMatch(results[a.applicationId]);
      const scoreB = getSkillMatch(results[b.applicationId]);

      // Keep unavailable analyses after completed analyses.
      if (scoreA === null && scoreB === null) {
        return 0;
      }

      if (scoreA === null) return 1;
      if (scoreB === null) return -1;

      return scoreB - scoreA;
    });
  }

  const filteredItems = sortedItems.filter(
    (item) =>
      !active ||
      matchesDocumentedSkill(
        results[item.applicationId],
        selectedSkill,
      ),
  );

  const visibleCount = Math.min(
    visibleLimit,
    filteredItems.length,
  );

  const allVisible = visibleLimit >= filteredItems.length;

  function toggleVisibleLimit() {
    if (allVisible) {
      setVisibleLimit(PAGE_SIZE);
    } else {
      setVisibleLimit((previous) => previous + PAGE_SIZE);
    }
  }

  return (
    <>
      <ul>
        {filteredItems.map((item, index) => (
          <RecruitmentApplicantRow
            key={item.applicationId}
            applicationId={item.applicationId}
            visible={index < visibleLimit}
          >
            {item.content}
          </RecruitmentApplicantRow>
        ))}
      </ul>

      {/* Show more / Show less */}
      {filteredItems.length > 0 && (
        <div className="mt-6 flex flex-col items-center gap-3">
          <p
            aria-live="polite"
            className="text-xs text-ink-muted"
          >
            {`Showing ${visibleCount} of ${filteredItems.length} applicants`}
          </p>

          {filteredItems.length > PAGE_SIZE && (
            <button
              type="button"
              onClick={toggleVisibleLimit}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-emerald-700 px-5 py-2.5 text-sm font-medium text-emerald-700 transition-all duration-300 ease-in-out hover:bg-emerald-50 active:scale-95"
            >
              {allVisible
                ? "Show less applicants"
                : "Show more applicants"}

              <ChevronDown
                size={16}
                aria-hidden="true"
                className={`transition-transform duration-[400ms] ease-in-out motion-reduce:transition-none ${
                  allVisible ? "rotate-180" : ""
                }`}
              />
            </button>
          )}
        </div>
      )}
    </>
  );
}