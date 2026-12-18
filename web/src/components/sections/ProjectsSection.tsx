"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, GraduationCap, Users } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";

const projectTypes = [
  {
    title: "Collaboration",
    description:
      "Build something together and gain practical experience as a team.",
    icon: Users,
  },
  {
    title: "Mentorship",
    description:
      "Learn from each other while working toward a practical goal.",
    icon: GraduationCap,
  },
];

export function ProjectsSection() {
  return (
    <section id="projects" className="py-[80px] md:py-[96px] bg-bg-sunken border-y border-line">
      <div className="container-page">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <SectionHeading
            eyebrow="Projects"
            title="Two ways to work together"
            description="Find someone whose skills you need and invite them to your project."
          />
          <Link
            href="/talent"
            className="inline-flex h-10 w-fit shrink-0 items-center gap-2 rounded-[10px] border border-line-strong px-4 text-sm font-medium text-ink transition-colors hover:border-emerald-700 hover:text-emerald-700"
          >
            Find talent <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {projectTypes.map(({ title, description, icon: Icon }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
            >
              <Card className="p-6 h-full">
                <div className="h-10 w-10 rounded-[8px] bg-emerald-100 grid place-items-center text-emerald-700">
                  <Icon size={18} />
                </div>
                <h3 className="mt-4 font-display text-[18px] font-medium text-ink leading-snug">
                  {title}
                </h3>
                <p className="mt-1.5 text-[13.5px] text-ink-muted leading-relaxed">
                  {description}
                </p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
