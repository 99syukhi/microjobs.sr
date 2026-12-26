import { WelcomeHeader } from "@/components/dashboard/WelcomeHeader";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { JobCard } from "@/components/dashboard/JobCard";
import { AutoFindMatches } from "@/components/matching/AutoFindMatches";
import { MatchesBanner } from "@/components/matching/MatchesBanner";
import { MatchNote } from "@/components/matching/MatchNote";
import { ActivityPanel } from "@/components/dashboard/ActivityPanel";
import { ProfileCard } from "@/components/dashboard/ProfileCard";
import { DashboardTopActions } from "@/components/dashboard/DashboardTopActions";
import { WorkspaceCard } from "@/components/dashboard/WorkspaceCard";
import { ProfileProgressCard } from "@/components/dashboard/ProfileProgressCard";
import { ProfileSavedNotice } from "@/components/dashboard/ProfileSavedNotice";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getMatchingAiModel } from "@/lib/ai/model";
import { getGreeting } from "@/lib/greetings";
import { getInbox, PREVIEW_COUNT } from "@/lib/inbox";
import { getJobMatches } from "@/lib/matching";
import { getJobNotifications } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";
import { MAX_SKILLS, normalizeSkill } from "@/lib/skills";
import { getDashboardStats } from "@/lib/stats";

import {
  FolderKanban,
  Send,
  BriefcaseBusiness,
  FileText,
  ArrowRight,
} from "lucide-react";


// Scoring new jobs can take a while.
export const maxDuration = 60;

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

const projectInvitations = await prisma.projectMember.findMany({
  where: {
    userId: user.id,
    status: "PENDING",
  },
  include: {
    project: {
      select: {
        id: true,
        title: true,
        type: true,
        creator: {
          select: {
            name: true,
          },
        },
      },
    },
  },
  orderBy: {
    createdAt: "desc",
  },
});

const currentProjects = await prisma.project.findMany({
  where: {
    status: "ACTIVE",
      OR: [
        {
          creatorId: user.id,
        },
        {
          members: {
            some: {
              userId: user.id,
              status: "ACCEPTED",
            },
          },
        },
      ],
    },
    select: {
      id: true,
      title: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

const myListings = await prisma.job.findMany({
  where: {
    creatorId: user.id,
    status: "OPEN",
  },
  select: {
    id: true,
    title: true,
  },
  orderBy: {
    createdAt: "desc",
  },
});

const requestsSent = await prisma.jobApplication.findMany({
  where: {
    userId: user.id,
  },
  select: {
    id: true,
    status: true,
    job: {
      select: {
        id: true,
        title: true,
      },
    },
  },
  orderBy: {
    createdAt: "desc",
  },
});

const ai = getMatchingAiModel();
const matching = await getJobMatches(user);
const stats = await getDashboardStats(user, matching);
const inbox = await getInbox(user.id, PREVIEW_COUNT);
const jobNotifications = await getJobNotifications(user.id);
const matchingIsOn = Boolean(matching.profile?.lastMatchedAt);

// The same jobs, in the same order, as the top of /matches.
const recommendedJobs = matching.best.slice(0, 3);

const cvUploadedAt = matching.profile?.cvUploadedAt;
const profileSkills = new Set(user.skills.map(normalizeSkill));
const suggestedSkills = (matching.profile?.cvSkills ?? [])
  .filter((skill) => !profileSkills.has(normalizeSkill(skill)))
  .slice(0, Math.min(6, Math.max(0, MAX_SKILLS - user.skills.length)));

const greeting = getGreeting(user.name);

  return (
    <main>
      <div className="max-w-6xl mx-auto pt-8">
        <ProfileSavedNotice />

        {/* Header */}

        <div
          className="
            flex
            justify-between
            items-start
            gap-5
            flex-wrap
          "
        >
          <WelcomeHeader greeting={greeting} />

          <DashboardTopActions
            inbox={inbox}
            jobNotifications={jobNotifications}
            name={user.name}
            email={user.email}
            projectInvitations={projectInvitations}
          />
        </div>

        {ai ? (
          <div className="mt-8">
            <MatchesBanner />
          </div>
        ) : matching.profile ? (
          <div className="mt-8">
            <a
              href="/matches"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-emerald-800"
            >
              <FileText size={16} aria-hidden="true" />

              <span>Manage CV data and matches</span>

              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
        ) : null}

        {/* Profile */}

        <div
          className="
            grid
            lg:grid-cols-[320px_1fr]
            gap-8
            mt-10
          "
        >
          {/* Left side */}

          <ProfileCard
            user={{
              id: user.id,
              name: user.name,
              location: user.location,
              bio: user.bio,
              skills: user.skills,
              createdAt: user.createdAt,
            }}
            suggestedSkills={ai ? suggestedSkills : []}
            cv={
              ai
                ? cvUploadedAt
                  ? {
                      fileName: matching.profile?.cvFileName ?? "CV",
                      uploadedAt: cvUploadedAt,
                    }
                  : null
                : undefined
            }
          />

          {/* Right side */}

          <div>
            <QuickActions />

            <div className="mt-8">
              <ProfileProgressCard
                stats={stats}
                user={{
                  name: user.name,
                  location: user.location,
                  bio: user.bio,
                  skills: user.skills,
                }}
              />
            </div>
          </div>
        </div>

        {/* Workspace */}

        <section className="mt-12">

          <div className="mb-5">
            <h2
              className="
                font-display
                text-2xl
                text-ink
              "
            >
              Your Workspace
            </h2>

            <p
              className="
                text-sm
                text-ink-muted
                mt-1
              "
            >
              Manage your projects, requests, and listings.
            </p>
          </div>

          <div
            className="
              grid
              md:grid-cols-3
              gap-5
            "
          >
            <WorkspaceCard
              title="Current Projects"
              count={`${currentProjects.length} Active`}
              description="Projects you are currently working on."
              icon={FolderKanban}
              href="/projects"
              items={currentProjects.map((project) => project.title)}
            />

            <WorkspaceCard
              title="Requests Sent"
              count={`${requestsSent.filter(
                (request) => request.status === "PENDING"
              ).length} Pending`}
              description="Jobs and collaborations you requested."
              icon={Send}
              href="/requests"
              items={requestsSent.map((request) => request.job.title)}
            />

            <WorkspaceCard
              title="My Listings"
              count={`${myListings.length} Active`}
              description="Jobs you posted for others."
              icon={BriefcaseBusiness}
              href="/listings"
              items={myListings.map((job) => job.title)}
            />
          </div>
        </section>

        {/* Recommended Jobs */}

        <section className="mt-12">

          <div
            className="
              flex
              justify-between
              items-center
              mb-5
            "
          >
            <h2
              className="
                font-display
                text-2xl
                text-ink
              "
            >
              Recommended Jobs
            </h2>

            <a
              href={ai ? "/matches" : "/jobs"}
              className="
                text-sm
                text-emerald-700
                hover:text-emerald-900
              "
            >
              {!ai
                ? "View all"
                : matchingIsOn
                  ? "View all matches"
                  : "Match with my CV"}
            </a>
          </div>

          {ai &&
            matchingIsOn &&
            matching.hasDetails &&
            matching.toScore.length > 0 && <AutoFindMatches />}

          <div
            className="
              grid
              md:grid-cols-2
              lg:grid-cols-3
              gap-5
            "
          >
            {recommendedJobs.length > 0 ? (
              recommendedJobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  applied={job.applied}
                  note={job.match && <MatchNote match={job.match} />}
                />
              ))
            ) : (
              <div
                className="
                  rounded-2xl
                  border
                  border-line
                  bg-bg-raised
                  px-6
                  py-10
                  text-center
                  md:col-span-2
                  lg:col-span-3
                "
              >
                <BriefcaseBusiness
                  size={28}
                  className="mx-auto text-emerald-700"
                />

                <h3 className="mt-3 font-display text-lg text-ink">
                  No recommendations yet
                </h3>

                <p className="mt-1 text-sm text-ink-muted">
                  {ai && !matchingIsOn
                    ? "Upload your CV and AI finds the jobs that fit you."
                    : "Check back later for new job opportunities."}
                </p>

                {ai && !matchingIsOn && (
                  <a
                    href="/matches"
                    className="mt-4 inline-block text-sm font-medium text-emerald-700 hover:text-emerald-900"
                  >
                    Match with my CV
                  </a>
                )}
              </div>
            )}
          </div>
        </section>

      </div>
    </main>
  );
}

