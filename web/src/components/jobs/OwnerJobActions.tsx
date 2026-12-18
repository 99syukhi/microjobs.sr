"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";

import { setJobOpen } from "@/app/actions/job";
import { Button } from "@/components/ui/Button";

type OwnerJobActionsProps = {
  jobId: string;
  isOpen: boolean;
  closedByAdmin: boolean;
};

export function OwnerJobActions({
  jobId,
  isOpen,
  closedByAdmin,
}: OwnerJobActionsProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function toggle() {
    setBusy(true);
    setError("");

    const result = await setJobOpen(jobId, !isOpen).catch(() => null);

    if (result?.success) {
      router.refresh();
    } else {
      setError(result?.error ?? "Something went wrong. Please try again.");
    }

    setBusy(false);
  }

  return (
    <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-6">
      <Link
        href={`/jobs/${jobId}/edit`}
        className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-emerald-700 px-4 text-sm font-medium text-white transition hover:bg-emerald-900"
      >
        <Pencil size={15} aria-hidden="true" />
        <span>Edit listing</span>
      </Link>

      {closedByAdmin ? (
        <p className="text-sm text-ink-muted">
          This listing was closed by an administrator.
        </p>
      ) : (
        <Button type="button" variant="secondary" disabled={busy} onClick={toggle}>
          {isOpen ? "Close listing" : "Reopen listing"}
        </Button>
      )}

      {error && <p className="w-full text-sm text-red-600">{error}</p>}
    </div>
  );
}
