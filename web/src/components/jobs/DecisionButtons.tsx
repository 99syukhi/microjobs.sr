"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { decideApplication } from "@/app/actions/applications";
import { Button } from "@/components/ui/Button";

type DecisionButtonsProps = {
  applicationId: string;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
};

/** Shows the choices that differ from the current decision. */
export function DecisionButtons({ applicationId, status }: DecisionButtonsProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function decide(nextStatus: "ACCEPTED" | "REJECTED") {
    setBusy(true);
    setError("");

    const result = await decideApplication(applicationId, nextStatus).catch(
      () => null
    );

    if (result?.success && result.conversationId) {
      router.push(`/messages/${result.conversationId}`);
      return;
    }

    if (result?.success) {
      router.refresh();
    } else {
      setError(result?.error ?? "Something went wrong. Please try again.");
    }

    setBusy(false);
  }

  return (
    <>
      {status !== "ACCEPTED" && (
        <Button type="button" disabled={busy} onClick={() => decide("ACCEPTED")}>
          Accept
        </Button>
      )}

      {status !== "REJECTED" && (
        <Button
          type="button"
          variant="secondary"
          disabled={busy}
          onClick={() => decide("REJECTED")}
        >
          Reject
        </Button>
      )}

      {error && <p className="w-full text-sm text-red-600">{error}</p>}
    </>
  );
}
