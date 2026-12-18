"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, MapPin } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";
import type { HomeData } from "@/lib/home";

const accentGradients = [
  "linear-gradient(135deg, var(--color-emerald-700), var(--color-emerald-300))",
  "linear-gradient(135deg, var(--color-teal-700), var(--color-emerald-300))",
  "linear-gradient(135deg, var(--color-gold-600), var(--color-emerald-300))",
];

const MAX_SKILLS = 4;

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function TalentSection({ talent }: { talent: HomeData["talent"] }) {
  if (talent.length === 0) {
    return null;
  }

  return (
    <section id="talent" className="py-[80px] md:py-[96px]">
      <div className="container-page">
        <SectionHeading
          eyebrow="Talent"
          title="New people on Microjobs"
          description="See what they can do and start a conversation."
          className="mb-10"
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {talent.map((person, i) => (
            <motion.div
              key={person.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
            >
              <Card className="p-6 flex flex-col gap-4 h-full">
                <div className="flex flex-col gap-4" data-no-translate>
                  <div
                    className="h-12 w-12 rounded-full grid place-items-center font-display text-[14px] font-semibold text-white"
                    style={{ background: accentGradients[i % accentGradients.length] }}
                    aria-hidden
                  >
                    {getInitials(person.name)}
                  </div>

                  <div className="flex flex-col gap-1 min-w-0">
                    <h3 className="font-display text-[16px] font-medium text-ink truncate">
                      {person.name}
                    </h3>
                    {person.location && (
                      <p className="flex items-center gap-1.5 text-[13px] text-ink-muted">
                        <MapPin size={13} className="shrink-0" />
                        <span className="truncate">{person.location}</span>
                      </p>
                    )}
                  </div>

                  {person.bio && (
                    <p className="text-[13.5px] leading-relaxed text-ink-muted line-clamp-3 break-words">
                      {person.bio}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-1.5">
                    {person.skills.slice(0, MAX_SKILLS).map((skill) => (
                      <span
                        key={skill}
                        className="max-w-full truncate rounded-full bg-bg-sunken px-2.5 py-1 text-[11.5px] font-medium text-ink-muted"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-auto pt-3 border-t border-line">
                  <Link
                    href={`/talent/${person.id}`}
                    className="inline-flex items-center gap-1 text-[12.5px] font-medium text-emerald-700 hover:text-emerald-900 transition-colors"
                  >
                    View profile <ArrowUpRight size={12} />
                  </Link>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
