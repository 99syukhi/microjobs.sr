"use client";

import { useEffect, useState } from "react";

const REFRESH_INTERVAL = 30_000;
const REFRESH_EVENT = "live-data-refresh";

/** Makes every live part of the current page fetch its data now. */
export function refreshLiveData() {
  window.dispatchEvent(new Event(REFRESH_EVENT));
}

/**
 * Starts with data from the server and keeps it current from an API route
 * while the page is open and visible.
 */
export function useLiveData<T>(
  url: string,
  initialData: T,
  enabled = true,
  interval = REFRESH_INTERVAL
) {
  const [data, setData] = useState(initialData);

  useEffect(() => setData(initialData), [initialData]);

  useEffect(() => {
    if (!enabled) return;

    let active = true;

    async function refresh() {
      if (document.visibilityState !== "visible") return;

      try {
        const response = await fetch(url);
        if (!response.ok) return;

        const nextData: T = await response.json();
        if (active) setData(nextData);
      } catch {
        // Keep the last known data and try again next time.
      }
    }

    // The browser's back button can bring back an older version of the page.
    refresh();

    const timer = setInterval(refresh, interval);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener(REFRESH_EVENT, refresh);

    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener(REFRESH_EVENT, refresh);
    };
  }, [url, enabled, interval]);

  return data;
}
