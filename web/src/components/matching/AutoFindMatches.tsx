"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

/**
 * Scores new jobs in the background for people who already use matching.
 * Stays quiet on failure, because the page still shows useful jobs.
 */
export function AutoFindMatches() {
  const router = useRouter();
  const started = useRef(false);
  const [working, setWorking] = useState(true);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    fetch("/api/matches", { method: "POST" })
      .then((response) => response.json())
      .then((result) => {
        if (result.success) router.refresh();
      })
      .catch(() => undefined)
      .finally(() => setWorking(false));
  }, [router]);

  if (!working) return null;

  return (
    <p role="status" className="mb-4 flex items-center gap-2 text-sm text-ink-muted">
      <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />
      <span>Checking new jobs for you...</span>
    </p>
  );
}
