"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { FileText, LoaderCircle, Sparkles, Upload, Trash2, } from "lucide-react";

import {
  deleteMatchingData,
  findMatches,
  uploadCv,
} from "@/app/actions/matching";
import { Button } from "@/components/ui/Button";

type MatchingPanelProps = {
  aiAvailable: boolean;
  hasSavedData: boolean;
  mayBeReviewed: boolean;
  isOn: boolean;
  hasDetails: boolean;
  cv: {
    fileName: string;
    summary: string;
    skills: string[];
  } | null;
};

const MAX_CV_SIZE = 3 * 1024 * 1024;

export function MatchingPanel({
  aiAvailable,
  hasSavedData,
  mayBeReviewed,
  isOn,
  hasDetails,
  cv,
}: MatchingPanelProps) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);

  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const busy = status !== null;

  async function run(
    steps: {
      status: string;
      action: () => Promise<{ success: boolean; error?: string }>;
    }[]
  ) {
    setError(null);
    setConfirmDelete(false);

    try {
      for (const step of steps) {
        setStatus(step.status);
        const result = await step.action();

        if (!result.success) {
          setError(result.error ?? null);
          break;
        }
      }
    } catch {
      setError("Something went wrong. Please try again.");
    }

    setStatus(null);
    router.refresh();
  }

  const matchStep = {
    status: "Finding your best matches...",
    action: findMatches,
  };

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (file.size > MAX_CV_SIZE) {
      setError("Your CV must be 3 MB or smaller.");
      return;
    }

    const formData = new FormData();
    formData.set("cv", file);

    run([
      { status: "Reading your CV...", action: () => uploadCv(formData) },
      matchStep,
    ]);
  }

  return (
    <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
      <h2 className="font-display text-xl text-ink">Your CV</h2>

      {!aiAvailable && (
        <p className="mt-2 text-sm text-ink-muted">
          AI matching is not available right now.
        </p>
      )}

      {cv ? (
        <div className="mt-3">
          <p className="flex items-center gap-2 text-sm font-medium text-ink">
            <FileText
              size={16}
              className="shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <span className="min-w-0 break-words">{cv.fileName}</span>
          </p>

          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            {cv.summary}
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            {cv.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-full bg-emerald-100 px-3 py-1 text-xs text-emerald-800"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      ) : aiAvailable ? (
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          Upload your CV for better matches, or use only your profile.
        </p>
      ) : null}

      {aiAvailable && (
        <p className="mt-5 max-w-3xl text-xs leading-relaxed text-ink-muted">
          <span>
            To find matches, we send the text of your CV, your skills, bio and location to Google AI. We try to remove email addresses and phone numbers first.
          </span>{" "}
          {mayBeReviewed && (
            <span className="font-medium text-ink">
              Google may use this text to improve its products, and people at Google may read it. Leave out anything private.
            </span>
          )}{" "}
          <span>
            We do not keep the CV file, only a work summary. It is not shown on your public profile.
          </span>
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        {aiAvailable && (
          <>
            <input
              ref={fileInput}
              type="file"
              accept="application/pdf,.pdf"
              onChange={handleFile}
              className="hidden"
              aria-label="Upload CV"
            />

            <Button
              type="button"
              variant={cv ? "secondary" : "primary"}
              disabled={busy}
              onClick={() => fileInput.current?.click()}
            >
              <Upload size={16} aria-hidden="true" />
              <span>{cv ? "Replace CV" : "Upload CV (PDF)"}</span>
            </Button>

            {hasDetails && !isOn && (
              <Button
                type="button"
                variant={cv ? "primary" : "secondary"}
                disabled={busy}
                onClick={() => run([matchStep])}
              >
                <Sparkles size={16} aria-hidden="true" />
                <span>{cv ? "Find my matches" : "Match with my profile"}</span>
              </Button>
            )}
          </>
        )}

        {hasSavedData && (
          <Button
            type="button"
            variant={aiAvailable ? "secondary" : "primary"}
            disabled={busy}
            onClick={() =>
              confirmDelete
                ? run([
                    {
                      status: "Deleting...",
                      action: deleteMatchingData,
                    },
                  ])
                : setConfirmDelete(true)
            }
          >
            <Trash2 size={16} aria-hidden="true" />

            <span>
              {confirmDelete
                ? "Click again to delete"
                : "Delete CV data and matches"}
            </span>
          </Button>
        )}
      </div>

      <div aria-live="polite">
        {status && (
          <p className="mt-4 flex items-center gap-2 text-sm text-ink-muted">
            <LoaderCircle
              size={15}
              className="animate-spin"
              aria-hidden="true"
            />
            <span>{status}</span>
          </p>
        )}

        {error && (
          <p className="mt-4 text-sm text-red-600">{error}</p>
        )}
      </div>
    </section>
  );
}
