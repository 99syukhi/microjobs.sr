"use client";

import Link from "next/link";
import { Edit3, ExternalLink, FileText, MapPin, Upload } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import { SuggestedSkills } from "@/components/dashboard/SuggestedSkills";
import { useLanguage } from "@/i18n/LanguageProvider";

type ProfileCardProps = {
  user: {
    id: string;
    name: string;
    location: string | null;
    bio: string | null;
    skills: string[];
    createdAt: Date;
  };
  /** Skills from the CV that are not on the profile yet. */
  suggestedSkills: string[];
  /** Leave out when AI matching, and so CV upload, is not available. */
  cv?: { fileName: string; uploadedAt: Date } | null;
};

export function ProfileCard({ user, suggestedSkills, cv }: ProfileCardProps) {
  const { language } = useLanguage();
  const reduceMotion = useReducedMotion();

  // A fixed time zone keeps the server and browser text the same.
  function formatDate(date: Date, withDay: boolean) {
    return date.toLocaleDateString(language === "nl" ? "nl-NL" : "en-GB", {
      day: withDay ? "numeric" : undefined,
      month: "long",
      year: "numeric",
      timeZone: "America/Paramaribo",
    });
  }

  const initials =
    user.name
      .trim()
      .split(/\s+/)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0.01 : 0.35, ease: "easeOut" }}
      className="flex h-full flex-col rounded-2xl border border-line bg-white p-6"
    >
      {/* Header */}
      <div className="flex items-center gap-4">
        <div
          className="
            h-14
            w-14
            flex-shrink-0
            rounded-2xl
            bg-emerald-100
            text-emerald-800
            font-display
            text-lg
            grid
            place-items-center
          "
        >
          {initials}
        </div>

        <div className="min-w-0">
          <p className="text-xs font-mono uppercase tracking-[0.12em] text-emerald-700">
            Your profile
          </p>

          <h2 className="font-display text-2xl text-ink mt-1 truncate">
            {user.name}
          </h2>
        </div>
      </div>

      {/* Location */}
      <div className="flex items-center gap-2 mt-5 text-sm text-ink-muted">
        <MapPin size={15} />
        <span>{user.location ?? "Location not added"}</span>
      </div>

      {/* Bio */}
      {user.bio ? (
        <p
          className="mt-5 line-clamp-6 whitespace-pre-line break-words text-sm leading-relaxed text-ink-muted"
          data-no-translate
        >
          {user.bio}
        </p>
      ) : (
        <Link
          href="/profile/edit"
          className="mt-5 text-sm font-medium text-emerald-700 hover:text-emerald-900"
        >
          Add a bio
        </Link>
      )}

      {/* Skills */}
      <div className="flex flex-wrap gap-2 mt-5">
        {user.skills.length > 0 ? (
          user.skills.map((skill, index) => (
            <motion.span
              key={skill}
              initial={reduceMotion ? false : { opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                duration: reduceMotion ? 0.01 : 0.25,
                delay: reduceMotion ? 0 : 0.15 + index * 0.04,
              }}
              whileHover={
                reduceMotion
                  ? undefined
                  : { y: -2, backgroundColor: "#a7f3d0" }
              }
              className="
                px-3
                py-1
                rounded-full
                bg-emerald-100
                text-emerald-800
                text-xs
                font-medium
              "
            >
              {skill}
            </motion.span>
          ))
        ) : (
          <p className="text-sm text-ink-faint">No skills added yet.</p>
        )}
      </div>

      {suggestedSkills.length > 0 && <SuggestedSkills skills={suggestedSkills} />}

      {/* Stays at the bottom, so the card lines up with the cards next to it */}
      <div className="mt-auto pt-6">
        {cv && (
          <Link
            href="/matches"
            className="flex items-center gap-3 rounded-xl bg-bg-sunken p-4 transition hover:bg-emerald-100"
          >
            <FileText size={20} className="shrink-0 text-emerald-700" aria-hidden="true" />

            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-ink" data-no-translate>
                {cv.fileName}
              </span>
              <span className="mt-0.5 block text-xs text-ink-muted">
                <span>CV uploaded on</span>{" "}
                <span data-no-translate>{formatDate(cv.uploadedAt, true)}</span>
              </span>
            </span>
          </Link>
        )}

        {cv === null && (
          <Link
            href="/matches"
            className="flex items-center gap-3 rounded-xl border border-dashed border-emerald-700 p-4 transition hover:bg-emerald-100"
          >
            <Upload size={20} className="shrink-0 text-emerald-700" aria-hidden="true" />

            <span>
              <span className="block text-sm font-medium text-ink">Upload your CV</span>
              <span className="mt-0.5 block text-xs text-ink-muted">
                AI finds jobs that fit you and suggests skills for your profile.
              </span>
            </span>
          </Link>
        )}

        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-5 text-sm font-medium text-emerald-700">
          <Link
            href="/profile/edit"
            className="inline-flex items-center gap-2 transition-colors hover:text-emerald-900"
          >
            <Edit3 size={15} aria-hidden="true" />
            <span>Edit profile</span>
          </Link>

          <Link
            href={`/talent/${user.id}`}
            className="inline-flex items-center gap-2 transition-colors hover:text-emerald-900"
          >
            <ExternalLink size={15} aria-hidden="true" />
            <span>View public profile</span>
          </Link>
        </div>

        <p className="mt-4 text-xs text-ink-muted">
          <span>Member since</span>{" "}
          <span data-no-translate>{formatDate(user.createdAt, false)}</span>
        </p>
      </div>
    </motion.div>
  );
}
