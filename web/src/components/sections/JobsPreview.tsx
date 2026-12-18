"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { MapPin, ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";
import type { HomeData } from "@/lib/home";

export function JobsPreview({ jobs }: { jobs: HomeData["jobs"] }) {
  return (
    <section id="jobs" className="py-[80px] md:py-[96px]">
      <div className="container-page">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <SectionHeading
            eyebrow="Jobs"
            title="Newest open jobs"
            description="Posted by people and businesses across Suriname."
          />
          <Link
            href="/jobs"
            className="inline-flex h-10 w-fit shrink-0 items-center gap-2 rounded-[10px] border border-line-strong px-4 text-sm font-medium text-ink transition-colors hover:border-emerald-700 hover:text-emerald-700"
          >
            View all jobs <ArrowUpRight size={15} />
          </Link>
        </div>

        {jobs.length === 0 && (
          <Card className="p-8 text-center text-[14px] text-ink-muted">
            <p>There are no open jobs right now.</p>
            <Link
              href="/jobs/create"
              className="mt-2 inline-block font-medium text-emerald-700 hover:text-emerald-900"
            >
              Post a job
            </Link>
          </Card>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {jobs.map((job, i) => (
            <motion.div
              key={job.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: i * 0.06 }}
            >
              <Link href={`/jobs/${job.id}`} className="block h-full">
                <Card className="p-5 h-full flex flex-col gap-4" data-no-translate>
                  <div className="h-9 w-9 rounded-[8px] bg-emerald-100 grid place-items-center font-display text-[13px] font-semibold text-emerald-700">
                    {job.postedBy.charAt(0).toUpperCase()}
                  </div>

                  <div className="flex flex-col gap-1 min-w-0">
                    <h3 className="font-display text-[16px] font-medium text-ink leading-snug line-clamp-3 break-words">
                      {job.title}
                    </h3>
                    <p className="text-[13px] text-ink-muted truncate">{job.postedBy}</p>
                  </div>

                  <div className="flex flex-col gap-1.5 text-[12.5px] text-ink-muted mt-auto pt-2 border-t border-line">
                    {job.location && (
                      <span className="flex items-center gap-1.5">
                        <MapPin size={13} className="shrink-0" />
                        <span className="truncate">{job.location}</span>
                      </span>
                    )}
                    <span className="font-mono text-[12.5px] text-ink pt-1">
                      SRD {job.budget.toLocaleString("en-US")}
                    </span>
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
