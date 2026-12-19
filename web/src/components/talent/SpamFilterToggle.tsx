"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Loader2 } from "lucide-react";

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

    const url = search
      ? `/talent?${search}`
      : "/talent";

    startTransition(() => {
      router.replace(url, {
        scroll: false
      });
    });
  }

  return (
    <div className="flex flex-col items-end gap-2">

      <button
        type="button"
        onClick={handleToggle}
        disabled={isPending}
        aria-pressed={enabled}
        aria-busy={isPending}
        className="
          flex items-center gap-2
          text-sm font-medium text-ink
          disabled:opacity-60
          disabled:cursor-wait
        "
      >
        AI Spam Filter

        <span
          className={`
            relative inline-flex h-6 w-11
            items-center rounded-full
            transition-colors
            ${
              enabled
                ? "bg-emerald-700"
                : "bg-gray-300"
            }
          `}
        >
          <span
            className={`
              h-4 w-4 rounded-full
              bg-white transition-transform
              ${
                enabled
                  ? "translate-x-6"
                  : "translate-x-1"
              }
            `}
          />
        </span>

        <span className="text-xs">
          {enabled ? "ON" : "OFF"}
        </span>
      </button>

      {isPending && (
        <div
          role="status"
          className="flex items-center gap-2 text-xs text-emerald-700"
        >
          <Loader2
            size={14}
            className="animate-spin"
          />

          {enabled
            ? "Updating results..."
            : "Analyzing profiles..."}
        </div>
      )}

    </div>
  );
}
