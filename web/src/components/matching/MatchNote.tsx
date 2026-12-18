"use client";

import { Sparkles } from "lucide-react";

import { useLanguage } from "@/i18n/LanguageProvider";

type MatchNoteProps = {
  match: {
    score: number;
    reasonEn: string;
    reasonNl: string;
    matchedSkills: string[];
    missingSkills: string[];
  };
};

function getLabel(score: number) {
  if (score >= 75) return "Strong match";
  if (score >= 55) return "Good match";
  return "Possible match";
}

/** Explains on a job card why the AI thinks the job fits. */
export function MatchNote({ match }: MatchNoteProps) {
  const { language } = useLanguage();

  return (
    <div className="mt-5 rounded-xl bg-bg-sunken px-4 py-3 text-sm">
      <p className="flex items-center gap-1.5 font-medium text-emerald-700">
        <Sparkles size={14} aria-hidden="true" />
        <span>{getLabel(match.score)}</span>
      </p>

      <p className="mt-1.5 leading-relaxed text-ink">
        {language === "nl" ? match.reasonNl : match.reasonEn}
      </p>

      {match.matchedSkills.length > 0 && (
        <p className="mt-2 text-xs text-ink-muted">
          <span className="font-medium">You have:</span>{" "}
          <span>{match.matchedSkills.join(", ")}</span>
        </p>
      )}

      {match.missingSkills.length > 0 && (
        <p className="mt-1 text-xs text-ink-muted">
          <span className="font-medium">Also asked for:</span>{" "}
          <span>{match.missingSkills.join(", ")}</span>
        </p>
      )}
    </div>
  );
}
