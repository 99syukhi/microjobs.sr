"use client";

import { useEffect } from "react";

import { recordProfileView } from "@/app/actions/profileViews";

/** Runs in the browser, so link previews and search bots are not counted. */
export function RecordProfileView({ profileId }: { profileId: string }) {
  useEffect(() => {
    recordProfileView(profileId).catch(() => undefined);
  }, [profileId]);

  return null;
}
