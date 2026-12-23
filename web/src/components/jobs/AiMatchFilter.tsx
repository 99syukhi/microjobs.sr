"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { LoaderCircle, RefreshCw, Sparkles } from "lucide-react";

import { rankApplicants } from "@/app/actions/applicantMatching";

type MatchState = {
  on: boolean;
  scores: Record<string, number>;
  order: Record<string, number>;
};

const MatchContext = createContext<MatchState>({
  on: false,
  scores: {},
  order: {},
});

/**
 * On/off switch for AI ranking of applicants. Turning it on asks the server to
 * score everyone (saved scores are reused) and sorts the list best first.
 * `ids` are the application ids in their normal order.
 */
export function AiMatchFilter({
  jobId,
  ids,
  children,
}: {
  jobId: string;
  ids: string[];
  children: ReactNode;
}) {
  const [on, setOn] = useState(false);
  const [scores, setScores] = useState<Record<string, number> | null>(null);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function load(force: boolean) {
    setError("");

    startTransition(async () => {
      const result = await rankApplicants(jobId, force).catch(() => null);

      if (result?.success) {
        setScores(result.scores);
        setOn(true);
      } else {
        setError(result?.error ?? "Something went wrong. Please try again.");
        setOn(false);
      }
    });
  }

  function toggle() {
    if (on) {
      setOn(false);
      setError("");
    } else if (scores) {
      setOn(true);
    } else {
      load(false);
    }
  }

  const state = useMemo<MatchState>(() => {
    const known = scores ?? {};
    const order: Record<string, number> = {};

    ids.forEach((id, index) => {
      order[id] = index;
    });

    if (on) {
      const ranked = ids
        .filter((id) => known[id] !== undefined)
        .sort((a, b) => known[b] - known[a] || order[a] - order[b]);
      const unscored = ids.filter((id) => known[id] === undefined);

      [...ranked, ...unscored].forEach((id, index) => {
        order[id] = index;
      });
    }

    return { on, scores: known, order };
  }, [on, scores, ids]);

  const active = on || pending;

  return (
    <div className="mt-4">
      <div
        className={`flex items-center justify-between gap-4 rounded-xl border px-4 py-3 transition ${
          active ? "border-emerald-200 bg-emerald-50" : "border-line bg-bg-sunken"
        }`}
      >
        <div className="flex min-w-0 items-start gap-3">
          <Sparkles
            size={18}
            aria-hidden="true"
            className={`mt-0.5 shrink-0 ${active ? "text-emerald-700" : "text-ink-faint"}`}
          />
          <div className="min-w-0">
            <p id="ai-match-label" className="text-sm font-medium text-ink">
              Best match with AI
            </p>
            <p className="text-xs text-ink-muted">
              {pending
                ? "Ranking applicants…"
                : on
                  ? "Applicants are sorted from best to lowest match."
                  : "Turn on to rank applicants by how well they fit this job."}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {on && !pending && (
            <button
              type="button"
              onClick={() => load(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 hover:text-emerald-900"
            >
              <RefreshCw size={13} aria-hidden="true" />
              Re-rank
            </button>
          )}

          {pending && (
            <LoaderCircle
              size={16}
              aria-hidden="true"
              className="animate-spin text-emerald-700"
            />
          )}

          <button
            type="button"
            role="switch"
            aria-checked={on}
            aria-labelledby="ai-match-label"
            disabled={pending}
            onClick={toggle}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 disabled:opacity-60 ${
              on ? "bg-emerald-700" : "bg-line"
            }`}
          >
            <span className="sr-only">{on ? "On" : "Off"}</span>
            <span
              aria-hidden="true"
              className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                on ? "translate-x-5" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <MatchContext.Provider value={state}>
        <ul className="flex flex-col">{children}</ul>
      </MatchContext.Provider>
    </div>
  );
}

/** One applicant row. Its position follows the AI ranking while it is on. */
export function RankedItem({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  const { order } = useContext(MatchContext);

  return (
    <li style={{ order: order[id] ?? 0 }} className="border-t border-line py-5">
      {children}
    </li>
  );
}

/** The match percentage of one applicant. Only visible while the switch is on. */
export function RankedScore({ id }: { id: string }) {
  const { on, scores } = useContext(MatchContext);

  if (!on) {
    return null;
  }

  const score = scores[id];

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        score === undefined
          ? "bg-bg-sunken text-ink-faint"
          : score >= 75
            ? "bg-emerald-700 text-white"
            : score >= 55
              ? "bg-emerald-100 text-emerald-800"
              : score >= 40
                ? "bg-gold-100 text-gold-600"
                : "bg-bg-sunken text-ink-muted"
      }`}
    >
      {score === undefined ? "Not scored" : `${score}% match`}
    </span>
  );
}
