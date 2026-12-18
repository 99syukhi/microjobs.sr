import { prisma } from "@/lib/prisma";

const MAX_ITEMS = 8;

export type JobNotification = {
  id: string;
  kind: "applied" | "accepted" | "rejected" | "joined" | "declined";
  /** The person who applied, decided or answered. */
  personName: string;
  /** The job or project it is about. */
  subject: string;
  href: string;
  isUnread: boolean;
};

export type JobNotifications = {
  unreadCount: number;
  items: JobNotification[];
};

/**
 * New applications to the user's jobs, decisions on their own applications,
 * and answers to their project invitations.
 */
export async function getJobNotifications(
  userId: string
): Promise<JobNotifications> {
  const received = { job: { creatorId: userId } };
  const decided = { userId, decidedAt: { not: null } };
  const answered = { project: { creatorId: userId }, respondedAt: { not: null } };
  const job = { select: { id: true, title: true, creator: { select: { name: true } } } };

  // Unread ones sort first because they have no "seen" date.
  const [
    newCount,
    decisionCount,
    answerCount,
    applications,
    decisions,
    answers,
  ] = await Promise.all([
    prisma.jobApplication.count({ where: { ...received, ownerSeenAt: null } }),
    prisma.jobApplication.count({ where: { ...decided, applicantSeenAt: null } }),
    prisma.projectMember.count({ where: { ...answered, ownerSeenAt: null } }),
    prisma.jobApplication.findMany({
      where: received,
      orderBy: [
        { ownerSeenAt: { sort: "desc", nulls: "first" } },
        { createdAt: "desc" },
      ],
      take: MAX_ITEMS,
      include: { job, user: { select: { name: true } } },
    }),
    prisma.jobApplication.findMany({
      where: decided,
      orderBy: [
        { applicantSeenAt: { sort: "desc", nulls: "first" } },
        { decidedAt: "desc" },
      ],
      take: MAX_ITEMS,
      include: { job, conversation: { select: { id: true } } },
    }),
    prisma.projectMember.findMany({
      where: answered,
      orderBy: [
        { ownerSeenAt: { sort: "desc", nulls: "first" } },
        { respondedAt: "desc" },
      ],
      take: MAX_ITEMS,
      include: {
        project: { select: { id: true, title: true } },
        user: { select: { name: true } },
      },
    }),
  ]);

  const items = [
    ...applications.map((application) => ({
      id: `applied-${application.id}`,
      kind: "applied" as const,
      personName: application.user.name,
      subject: application.job.title,
      href: `/jobs/${application.job.id}#applications`,
      isUnread: !application.ownerSeenAt,
      date: application.createdAt.getTime(),
    })),
    ...decisions.map((application) => ({
      id: `decided-${application.id}`,
      kind:
        application.status === "ACCEPTED"
          ? ("accepted" as const)
          : ("rejected" as const),
      personName: application.job.creator.name,
      subject: application.job.title,
      href:
        application.status === "ACCEPTED" && application.conversation
          ? `/messages/${application.conversation.id}`
          : `/jobs/${application.job.id}`,
      isUnread: !application.applicantSeenAt,
      date: application.decidedAt?.getTime() ?? 0,
    })),
    ...answers.map((member) => ({
      id: `answer-${member.id}`,
      kind:
        member.status === "ACCEPTED" ? ("joined" as const) : ("declined" as const),
      personName: member.user.name,
      subject: member.project.title,
      href: `/projects/${member.project.id}`,
      isUnread: !member.ownerSeenAt,
      date: member.respondedAt?.getTime() ?? 0,
    })),
  ]
    .sort((a, b) => Number(b.isUnread) - Number(a.isUnread) || b.date - a.date)
    .slice(0, MAX_ITEMS)
    .map(({ date: _date, ...item }) => item);

  return { unreadCount: newCount + decisionCount + answerCount, items };
}
