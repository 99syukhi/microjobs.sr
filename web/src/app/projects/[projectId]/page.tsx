import Link from "next/link";
import { ArrowLeft, Clock3, MessagesSquare } from "lucide-react";
import { notFound, redirect } from "next/navigation";

import { InvitePeople } from "@/components/projects/InvitePeople";
import { MarkResponsesSeen } from "@/components/projects/MarkResponsesSeen";
import { ProjectInvitationActions } from "@/components/projects/ProjectInvitationActions";
import { getCurrentUser } from "@/lib/auth";
import { getInitials } from "@/lib/chat";
import { prisma } from "@/lib/prisma";

interface ProjectPageProps {
  params: Promise<{
    projectId: string;
  }>;
}

const memberGroups = [
  { status: "ACCEPTED", title: "Accepted", style: "bg-emerald-100 text-emerald-800" },
  { status: "PENDING", title: "Waiting for an answer", style: "bg-gold-100 text-gold-600" },
  { status: "DECLINED", title: "Declined", style: "bg-bg-sunken text-ink-muted" },
] as const;

const personSelect = {
  select: { id: true, name: true, location: true, isActive: true },
} as const;

type Person = {
  id: string;
  name: string;
  location: string | null;
  isActive: boolean;
};

function PersonRow({
  person,
  isYou,
  label,
  labelStyle,
}: {
  person: Person;
  isYou: boolean;
  label: string;
  labelStyle: string;
}) {
  return (
    <li className="flex items-center gap-4 py-3">
      <span
        aria-hidden="true"
        data-no-translate
        className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-100 text-sm font-semibold text-emerald-800"
      >
        {getInitials(person.name)}
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-ink">
          {person.isActive ? (
            <Link
              href={`/talent/${person.id}`}
              className="hover:text-emerald-700"
              data-no-translate
            >
              {person.name}
            </Link>
          ) : (
            <span data-no-translate>{person.name}</span>
          )}{" "}
          {isYou && <span className="text-sm font-normal text-ink-muted">(you)</span>}
        </p>

        {person.location && (
          <p className="truncate text-sm text-ink-muted" data-no-translate>
            {person.location}
          </p>
        )}
      </div>

      <span
        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${labelStyle}`}
      >
        {label}
      </span>
    </li>
  );
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const { projectId } = await params;

  // Only the owner and invited people can open a project.
  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      OR: [{ creatorId: user.id }, { members: { some: { userId: user.id } } }],
    },
    include: {
      creator: personSelect,
      conversation: { select: { id: true } },
      members: {
        orderBy: { createdAt: "asc" },
        include: { user: personSelect },
      },
    },
  });

  if (!project) {
    notFound();
  }

  const isCreator = project.creatorId === user.id;
  const ownStatus = project.members.find(
    (member) => member.userId === user.id
  )?.status;
  const isInTeam = isCreator || ownStatus === "ACCEPTED";

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-4 py-10 sm:px-6">
      {isCreator && (
        <MarkResponsesSeen
          ids={project.members
            .filter((member) => member.respondedAt && !member.ownerSeenAt)
            .map((member) => member.id)}
        />
      )}

      <Link
        href="/projects"
        className="inline-flex items-center gap-2 text-sm text-ink-muted transition hover:text-emerald-700"
      >
        <ArrowLeft size={15} />
        Back to projects
      </Link>

      <section className="mt-8 overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
        <div className="h-2 bg-emerald-700" />

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-800">
              {project.type === "COLLABORATION" ? "Collaboration" : "Mentorship"}
            </span>

            <span className="rounded-full bg-bg-sunken px-2.5 py-1 text-ink-muted">
              {project.status}
            </span>
          </div>

          <h1
            className="mt-4 break-words font-display text-3xl tracking-[-0.025em] text-ink sm:text-4xl"
            data-no-translate
          >
            {project.title}
          </h1>

          <p
            className="mt-4 max-w-2xl whitespace-pre-wrap break-words text-base leading-relaxed text-ink-muted"
            data-no-translate
          >
            {project.description}
          </p>

          {isInTeam &&
            (project.conversation ? (
              <Link
                href={`/messages/${project.conversation.id}`}
                className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-800 px-5 text-sm font-medium text-white transition hover:bg-emerald-900"
              >
                <MessagesSquare size={17} aria-hidden="true" />
                <span>Open group chat</span>
              </Link>
            ) : (
              <p className="mt-6 text-sm text-ink-muted">
                The group chat starts when the first person accepts.
              </p>
            ))}
        </div>
      </section>

      {!isCreator && ownStatus === "PENDING" && (
        <section className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
          <div className="flex items-start gap-4">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-emerald-700 shadow-sm">
              <Clock3 size={20} aria-hidden="true" />
            </div>

            <div>
              <h2 className="font-display text-xl text-ink">
                You&apos;ve been invited to collaborate
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                If you accept, you join the project&apos;s group chat and can see
                who else is in the team.
              </p>

              <ProjectInvitationActions projectId={project.id} />
            </div>
          </div>
        </section>
      )}

      {!isCreator && ownStatus === "DECLINED" && (
        <p className="mt-6 rounded-2xl border border-line bg-white p-6 text-sm text-ink-muted">
          You declined this invitation.
        </p>
      )}

      <section className="mt-6 rounded-2xl border border-line bg-white p-6">
        <h2 className="font-display text-xl text-ink">People</h2>

        <ul className="mt-2">
          <PersonRow
            person={project.creator}
            isYou={isCreator}
            label="Project owner"
            labelStyle="bg-emerald-700 text-white"
          />
        </ul>

        {isInTeam &&
          memberGroups.map(({ status, title, style }) => {
            const members = project.members.filter(
              (member) => member.status === status
            );

            // Who declined is only useful to the owner.
            if (members.length === 0 || (status === "DECLINED" && !isCreator)) {
              return null;
            }

            return (
              <div key={status} className="mt-3 border-t border-line pt-4">
                <h3 className="text-sm font-medium text-ink">
                  <span>{title}</span> <span>({members.length})</span>
                </h3>

                <ul className="mt-1">
                  {members.map((member) => (
                    <PersonRow
                      key={member.id}
                      person={member.user}
                      isYou={member.userId === user.id}
                      label={status}
                      labelStyle={style}
                    />
                  ))}
                </ul>
              </div>
            );
          })}
      </section>

      {isCreator && project.status === "ACTIVE" && (
        <InvitePeople projectId={project.id} />
      )}
    </main>
  );
}
