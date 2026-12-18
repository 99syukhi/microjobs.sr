"use client";

import { useEffect } from "react";

import { markProjectResponsesSeen } from "@/app/actions/project";

/** Pass only members whose answer the owner has not seen yet. */
export function MarkResponsesSeen({ ids }: { ids: string[] }) {
  const key = ids.join(",");

  useEffect(() => {
    if (key) markProjectResponsesSeen(key.split(",")).catch(() => undefined);
  }, [key]);

  return null;
}
