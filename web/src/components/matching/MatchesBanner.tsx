import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

/** Points people to the AI matches page. */
export function MatchesBanner() {
  return (
    <section className="flex flex-col gap-5 rounded-2xl bg-emerald-900 p-6 text-white sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-4">
        <Sparkles size={22} className="mt-1 shrink-0" aria-hidden="true" />

        <div>
          <h2 className="font-display text-xl">Find jobs that fit you</h2>

          <p className="mt-1 text-sm leading-relaxed text-emerald-100">
            AI compares open jobs with your CV and profile, and tells you why they fit.
          </p>
        </div>
      </div>

      <Link
        href="/matches"
        className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-medium text-emerald-900 transition hover:bg-emerald-100"
      >
        <span>See my matches</span>
        <ArrowRight size={15} aria-hidden="true" />
      </Link>
    </section>
  );
}
