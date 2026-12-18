"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";

/** Skills from the CV that are not on the profile yet. One click adds them. */
export function SuggestedSkills({ skills }: { skills: string[] }) {
  const router = useRouter();
  const [adding, setAdding] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function add(skill: string) {
    setAdding(skill);
    setError("");

    try {
      const response = await fetch("/api/profile/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skill }),
      });

      if (!response.ok) throw new Error();
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    }

    setAdding(null);
  }

  return (
    <div className="mt-6 border-t border-line pt-5">
      <h3 className="text-sm font-medium text-ink">Found in your CV</h3>
      <p className="mt-1 text-xs text-ink-muted">
        Click a skill to add it to your profile.
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {skills.map((skill) => (
          <button
            key={skill}
            type="button"
            disabled={adding !== null}
            onClick={() => add(skill)}
            className="inline-flex max-w-full items-center gap-1 rounded-full border border-dashed border-emerald-700 px-3 py-1 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
          >
            <Plus size={12} className="shrink-0" aria-hidden="true" />
            <span className="truncate" data-no-translate>
              {skill}
            </span>
          </button>
        ))}
      </div>

      {error && <p className="mt-3 text-xs text-red-600">{error}</p>}
    </div>
  );
}
