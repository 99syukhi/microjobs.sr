import Link from "next/link";
import { MapPin } from "lucide-react";

import { DecisionButtons } from "@/components/jobs/DecisionButtons";
import { MarkApplicationsSeen } from "@/components/jobs/MarkApplicationsSeen";

import {
  RecruitmentApplicantList,
  RecruitmentFilterPanel,
} from "@/components/jobs/RecruitmentFilterToggle";

import { MessageButton } from "@/components/messages/MessageButton";
import { OpenChatLink } from "@/components/messages/OpenChatLink";
import { getInitials } from "@/lib/chat";
import { prisma } from "@/lib/prisma";

const statusStyles = {
  PENDING: "bg-gold-100 text-gold-600",
  ACCEPTED: "bg-emerald-100 text-emerald-800",
  REJECTED: "bg-red-50 text-red-700",
};

/** Display job applications to the job owner. */
export async function ApplicantList({
  jobId,
}: {
  jobId: string;
}) {
  const applications = await prisma.jobApplication.findMany({
    where: { jobId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      status: true,
      message: true,
      ownerSeenAt: true,
      conversation: {
        select: { id: true },
      },
      user: {
        select: {
          id: true,
          name: true,
          location: true,
          bio: true,
          skills: true,
          isActive: true,
        },
      },
    },
  });

  const recruitmentFilterEnabled =
    process.env.RECRUITMENT_FILTER_ENABLED === "true";

  return (
    <section
      id="applications"
      className="mt-6 rounded-2xl border border-line bg-white p-6"
    >
      <MarkApplicationsSeen
        ids={applications
          .filter((application) => !application.ownerSeenAt)
          .map((application) => application.id)}
      />

      <RecruitmentFilterPanel
        jobId={jobId}
        count={applications.length}
        applicationIds={applications.map(
          (application) => application.id,
        )}
        enabled={recruitmentFilterEnabled}
      >
        {/* Empty state */}
        {applications.length === 0 && (
          <p className="mt-2 text-sm text-ink-muted">
            Nobody has applied yet. You get a notification
            when someone does.
          </p>
        )}

        {/* Applicant list */}
        <RecruitmentApplicantList
          items={applications.map(
            ({
              id,
              status,
              message,
              ownerSeenAt,
              conversation,
              user,
            }) => ({
              applicationId: id,
              content: (
                <div
                  key={id}
                  className="flex items-start gap-4"
                >
                  {/* Applicant avatar */}
                  <span
                    aria-hidden="true"
                    data-no-translate
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-100 text-sm font-semibold text-emerald-800"
                  >
                    {getInitials(user.name)}
                  </span>

                  <div className="min-w-0 flex-1">
                    {/* Applicant name and status */}
                    <div className="flex flex-wrap items-center gap-2">
                      <h3
                        className="font-medium text-ink"
                        data-no-translate
                      >
                        {user.name}
                      </h3>

                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${statusStyles[status]}`}
                      >
                        {status}
                      </span>

                      {!ownerSeenAt && (
                        <span className="rounded-full bg-emerald-700 px-2.5 py-1 text-[11px] font-medium text-white">
                          New
                        </span>
                      )}
                    </div>

                    {/* Applicant location */}
                    {user.location && (
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-muted">
                        <MapPin
                          size={14}
                          aria-hidden="true"
                        />

                        <span data-no-translate>
                          {user.location}
                        </span>
                      </p>
                    )}

                    {/* Application message or profile bio */}
                    {(message || user.bio) && (
                      <p
                        className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-ink-muted"
                        data-no-translate
                      >
                        {message || user.bio}
                      </p>
                    )}

                    {/* Applicant skills */}
                    {user.skills.length > 0 && (
                      <div
                        className="mt-3 flex flex-wrap gap-2"
                        data-no-translate
                      >
                        {user.skills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-full bg-emerald-100 px-3 py-1 text-xs text-emerald-800"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Application actions */}
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <DecisionButtons
                        applicationId={id}
                        status={status}
                      />

                      {conversation && (
                        <OpenChatLink
                          conversationId={conversation.id}
                        />
                      )}

                      {user.isActive && (
                        <>
                          {!conversation && (
                            <MessageButton
                              userId={user.id}
                              userName={user.name}
                            />
                          )}

                          <Link
                            href={`/talent/${user.id}`}
                            className="text-sm font-medium text-emerald-700 hover:text-emerald-900"
                          >
                            View profile
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ),
            }),
          )}
        />
      </RecruitmentFilterPanel>
    </section>
  );
}