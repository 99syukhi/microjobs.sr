"use client";

import { useState, type ReactNode } from "react";
import { Sparkles } from "lucide-react";

/**
 * On/off switch for AI ranking of applicants. UI only for now: when it is on,
 * every applicant (marked with `data-ai-slot` children) shows a placeholder
 * where the match score and reason will go. No AI is called yet.
 */
export function AiMatchFilter({
  count,
  children,
}: {
  count: number;
  children: ReactNode;
}) {
  const [on, setOn] = useState(false);

  return (
    <div className="group mt-4" data-ai={on ? "on" : "off"}>
      <div
        className={`flex items-center justify-between gap-4 rounded-xl border px-4 py-3 transition ${
          on ? "border-emerald-200 bg-emerald-50" : "border-line bg-bg-sunken"
        }`}
      >
        <div className="flex min-w-0 items-start gap-3">
          <Sparkles
            size={18}
            aria-hidden="true"
            className={`mt-0.5 shrink-0 ${on ? "text-emerald-700" : "text-ink-faint"}`}
          />
          <div className="min-w-0">
            <p id="ai-match-label" className="text-sm font-medium text-ink">
              Best match with AI
            </p>
            <p className="text-xs text-ink-muted">
              {on
                ? `Ranking ${count} applicant${count === 1 ? "" : "s"} against this job.`
                : "Turn on to rank applicants by how well they fit this job."}
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-labelledby="ai-match-label"
          onClick={() => setOn((value) => !value)}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 ${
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

      <p className="mt-2 hidden text-xs text-ink-faint group-data-[ai=on]:block">
        AI scoring is not connected yet. Placeholders show where results will appear.
      </p>

      {children}
    </div>
  );
}
