"use client";

import { useEffect } from "react";

import { markApplicationsSeen } from "@/app/actions/applications";

/** Pass only applications that still have an unread notification. */
export function MarkApplicationsSeen({ ids }: { ids: string[] }) {
  const key = ids.join(",");

  useEffect(() => {
    if (key) markApplicationsSeen(key.split(",")).catch(() => undefined);
  }, [key]);

  return null;
}
