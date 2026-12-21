"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Loader2, Sparkles } from "lucide-react";

interface SpamFilterToggleProps {
  enabled: boolean;
  query: string;
  selectedSkill: string;
}

export function SpamFilterToggle({
  enabled,
  query,
  selectedSkill,
}: SpamFilterToggleProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleToggle() {
    const params = new URLSearchParams();

    // Preserve active search filters.
    if (query) {
      params.set("q", query);
    }

    if (selectedSkill) {
      params.set("skill", selectedSkill);
    }

    if (!enabled) {
      params.set("spam", "on");
    }

    const search = params.toString();
    const url = search ? `/talent?${search}` : "/talent";

    startTransition(() => {
      router.replace(url, { scroll: false });
    });
  }

  return (
    <div
      data-spam-pending={isPending ? "true" : "false"}
      className="flex flex-col items-start gap-2 sm:items-end"
    >
      <button
        type="button"
        role="switch"
        aria-label="AI Spam Filter"
        aria-checked={enabled}
        aria-busy={isPending}
        disabled={isPending}
        onClick={handleToggle}
        className="flex cursor-pointer items-center gap-3 text-sm text-ink disabled:cursor-wait disabled:opacity-60"
      >
        {/* Filter label */}
        <span className="grid grid-cols-[16px_1fr] items-center gap-x-2 text-left">
          <Sparkles
            size={16}
            aria-hidden="true"
            className="text-emerald-700"
          />

          <span className="text-sm font-medium">
            AI Spam Filter
          </span>

          <span className="col-start-2 mt-0.5 text-xs text-ink-muted">
            Hide potential spam profiles.
          </span>
        </span>

        {/* Toggle switch */}
        <span
          aria-hidden="true"
          className={`relative h-7 w-12 shrink-0 rounded-full transition-all duration-200 ease-in-out hover:brightness-95 active:scale-95 ${
            enabled ? "bg-emerald-700" : "bg-gray-300"
          }`}
        >
          <span
            className={`absolute left-0 top-1 h-5 w-5 rounded-full bg-white transition-transform duration-200 ease-in-out ${
              enabled ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </span>

        <span className="text-sm">
          {enabled ? "ON" : "OFF"}
        </span>
      </button>

      {/* Loading indicator */}
      {isPending && (
        <div
          role="status"
          className="flex items-center gap-2 text-xs text-emerald-700"
        >
          <Loader2
            size={14}
            className="animate-spin"
            aria-hidden="true"
          />

          {enabled
            ? "Updating results..."
            : "Analyzing profiles..."}
        </div>
      )}
    </div>
  );
}