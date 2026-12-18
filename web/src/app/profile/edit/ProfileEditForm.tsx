"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, X } from "lucide-react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import { updateProfile } from "@/app/actions/profile";
import { rememberProfileSaved } from "@/components/dashboard/ProfileSavedNotice";
import { Button } from "@/components/ui/Button";
import { InputField } from "@/components/ui/InputField";

type ProfileEditProps = {
  initialName: string;
  initialLocation: string | null;
  initialBio: string | null;
  initialSkills: string[];
  email: string;
};

export function ProfileEditForm({
  initialName,
  initialLocation,
  initialBio,
  initialSkills,
  email,
}: ProfileEditProps) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();

  const [name, setName] = useState(initialName);
  const [location, setLocation] = useState(initialLocation ?? "");
  const [bio, setBio] = useState(initialBio ?? "");
  const [skills, setSkills] = useState(initialSkills);
  const [newSkill, setNewSkill] = useState("");

  const [error, setError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);

  function addSkill() {
    const skill = newSkill.trim();

    if (!skill) return;

    if (
      skills.some(
        (item) => item.toLowerCase() === skill.toLowerCase()
      )
    ) {
      setNewSkill("");
      return;
    }

    if (skills.length >= 10) {
      setError("You can add up to 10 skills.");
      return;
    }

    setSkills([...skills, skill]);
    setNewSkill("");
    setError(undefined);
  }

  function removeSkill(skillToRemove: string) {
    setSkills(skills.filter((skill) => skill !== skillToRemove));
  }

  function handleSkillKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") {
      e.preventDefault();
      addSkill();
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    setError(undefined);
    setSubmitting(true);

    const result = await updateProfile(name, location, bio, skills);

    if (!result.success) {
      setError(result.error);
      setSubmitting(false);
      return;
    }

    rememberProfileSaved();
    router.push("/dashboard");
  }

  const chipTransition = reduceMotion
    ? { duration: 0.01 }
    : { type: "spring" as const, stiffness: 500, damping: 32 };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <InputField
        label="Full name"
        name="name"
        value={name}
        onChange={(e) => {
          setName(e.target.value);
        }}
        placeholder="Your name"
        required
      />

      <InputField
        label="Email"
        name="email"
        type="email"
        value={email}
        disabled
      />

      <InputField
        label="Location"
        name="location"
        value={location}
        onChange={(e) => {
          setLocation(e.target.value);
        }}
        placeholder="Paramaribo, Suriname"
      />

      <div>
        <label className="block text-sm font-medium text-ink mb-2">
          Bio
        </label>

        <textarea
          value={bio}
          onChange={(e) => {
            setBio(e.target.value);
          }}
          placeholder="Tell people a little about yourself..."
          maxLength={500}
          rows={5}
          className="
            w-full
            rounded-xl
            border
            border-line-strong
            bg-white
            px-4
            py-3
            text-sm
            text-ink
            outline-none
            transition
            focus:border-emerald-600
            resize-none
          "
        />

        <p className="text-xs text-ink-faint mt-2 text-right">
          {bio.length}/500
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-ink mb-2">
          Skills
        </label>

        <motion.div layout className="flex flex-wrap gap-2 mb-3">
          <AnimatePresence initial={false}>
            {skills.map((skill) => (
              <motion.span
                key={skill}
                layout
                initial={
                  reduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.7, y: 4 }
                }
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={
                  reduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.7, y: -4 }
                }
                transition={chipTransition}
                className="
                  inline-flex
                  items-center
                  gap-1.5
                  rounded-full
                  bg-emerald-100
                  px-3
                  py-1.5
                  text-xs
                  font-medium
                  text-emerald-800
                "
              >
                {skill}

                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  className="hover:text-red-600 transition"
                  aria-label={`Remove ${skill}`}
                >
                  <X size={13} />
                </button>
              </motion.span>
            ))}
          </AnimatePresence>
        </motion.div>

        <div className="flex gap-2">
          <input
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            onKeyDown={handleSkillKeyDown}
            placeholder="Add a skill"
            className="
              flex-1
              h-11
              rounded-xl
              border
              border-line-strong
              bg-white
              px-4
              text-sm
              text-ink
              outline-none
              focus:border-emerald-600
            "
          />

          <motion.button
            type="button"
            onClick={addSkill}
            whileTap={reduceMotion ? undefined : { scale: 0.94 }}
            className="
              h-11
              rounded-xl
              border
              border-line-strong
              px-4
              text-sm
              font-medium
              text-ink
              hover:bg-bg-sunken
              transition
            "
          >
            Add
          </motion.button>
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex items-center justify-between pt-2">
        <Link
          href="/dashboard"
          className="
            inline-flex
            items-center
            gap-2
            text-sm
            text-ink-muted
            hover:text-ink
          "
        >
          <ArrowLeft size={16} />
          Cancel
        </Link>

        <Button type="submit" variant="primary" size="lg" disabled={submitting}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={submitting ? "saving" : "save"}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: reduceMotion ? 0.01 : 0.15 }}
              className="inline-block"
            >
              {submitting ? "Saving..." : "Save changes"}
            </motion.span>
          </AnimatePresence>
        </Button>
      </div>
    </form>
  );
}