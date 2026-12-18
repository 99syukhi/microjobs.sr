"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const STORAGE_KEY = "profile-saved";

/** Makes the dashboard show "Changes saved" when it opens next. */
export function rememberProfileSaved() {
  try {
    sessionStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // Without storage the profile is still saved, only the notice is missing.
  }
}

/** Small inline hummingbird — no external assets, uses emerald palette + warm throat accent. */
function Hummingbird({ reduceMotion }: { reduceMotion: boolean }) {
  const wingVariants = reduceMotion
    ? {}
    : {
        animate: {
          rotate: [0, -18, 0, -14, 0],
          transition: {
            duration: 0.9,
            repeat: 2,
            ease: "easeInOut" as const,
          },
        },
      };

  const bodyVariants = reduceMotion
    ? {}
    : {
        animate: {
          y: [0, -2, 0, -1.5, 0],
          transition: {
            duration: 1.8,
            repeat: 1,
            ease: "easeInOut" as const,
          },
        },
      };

  return (
    <motion.svg
      viewBox="0 0 64 48"
      width={34}
      height={26}
      aria-hidden="true"
      {...bodyVariants}
    >
      {/* tail */}
      <path
        d="M6 26c-3 1-5 3-6 6 4 0 7-1 9-3z"
        fill="#047857"
      />
      {/* body */}
      <path
        d="M10 24c0-8 8-14 18-14 8 0 14 4 17 9 2-1 5-1 7 1-2 1-4 1-6 1 1 3 0 6-2 8-3 4-9 6-15 6-11 0-19-5-19-11z"
        fill="#059669"
      />
      {/* throat accent (warm) */}
      <path
        d="M14 25c2 3 6 5 10 5-2-3-3-6-3-9-4 0-6 2-7 4z"
        fill="#f59e0b"
      />
      {/* beak */}
      <path
        d="M46 20c4-1 8-1 11 0-3 2-7 2-11 1z"
        fill="#065f46"
      />
      {/* eye */}
      <circle cx="34" cy="20" r="1.4" fill="#052e2b" />
      {/* wing */}
      <motion.path
        d="M20 20c-2-8 4-15 12-16-1 7-2 13-6 17-2 2-4 1-6-1z"
        fill="#10b981"
        style={{ transformOrigin: "22px 18px" }}
        {...wingVariants}
      />
    </motion.svg>
  );
}

export function ProfileSavedNotice() {
  const reduceMotion = useReducedMotion();
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(STORAGE_KEY)) {
        sessionStorage.removeItem(STORAGE_KEY);
        setSaved(true);
      }
    } catch {
      // Storage is not available.
    }
  }, []);

  useEffect(() => {
    if (!saved) return;

    const timer = setTimeout(() => setSaved(false), 5000);

    return () => clearTimeout(timer);
  }, [saved]);

  return (
    <div role="status">
      <AnimatePresence>
        {saved && (
          <motion.div
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, height: 0 }}
            animate={
              reduceMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, height: "auto" }
            }
            exit={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -8, height: 0 }
            }
            transition={{ duration: reduceMotion ? 0.01 : 0.3, ease: "easeOut" }}
            className="
              mb-6
              overflow-hidden
              rounded-xl
              border
              border-emerald-200
              bg-emerald-50
              px-4
              py-3
            "
          >
            <div className="flex items-center gap-3">
              <motion.div
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -12, scale: 0.7 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{
                  delay: reduceMotion ? 0 : 0.1,
                  type: reduceMotion ? "tween" : "spring",
                  stiffness: 300,
                  damping: 18,
                }}
                className="flex-shrink-0"
              >
                <Hummingbird reduceMotion={!!reduceMotion} />
              </motion.div>

              <span className="text-sm font-medium text-ink">
                Changes saved
              </span>

              <button
                type="button"
                onClick={() => setSaved(false)}
                className="
                  ml-auto
                  text-ink-faint
                  hover:text-ink
                  transition
                "
                aria-label="Dismiss notification"
              >
                <X size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
