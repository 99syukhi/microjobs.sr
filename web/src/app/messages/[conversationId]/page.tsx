import { notFound, redirect } from "next/navigation";

import { MarkApplicationsSeen } from "@/components/jobs/MarkApplicationsSeen";
import { ChatWindow } from "@/components/messages/ChatWindow";
import { getCurrentUser } from "@/lib/auth";
import { chatMessageSelect, toChatMessage } from "@/lib/chat";
import { conversationAccess } from "@/lib/conversations";
import { prisma } from "@/lib/prisma";

interface ConversationPageProps {
  params: Promise<{
    conversationId: string;
  }>;
}

export default async function ConversationPage({
  params,
}: ConversationPageProps) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const { conversationId } = await params;
  const person = { select: { id: true, name: true, isActive: true } };

  const conversation = await prisma.conversation.findFirst({
    where: {
      id: conversationId,
      ...conversationAccess(user.id),
    },
    select: {
      id: true,
      starterId: true,
      starter: person,
      receiver: person,
      application: {
        select: {
          id: true,
          userId: true,
          applicantSeenAt: true,
          job: { select: { id: true, title: true } },
        },
      },
      project: {
        select: {
          id: true,
          title: true,
          creator: person,
          members: { where: { status: "ACCEPTED" }, select: { user: person } },
        },
      },
      messages: {
        orderBy: { createdAt: "asc" },
        select: chatMessageSelect,
      },
    },
  });

  if (!conversation) {
    notFound();
  }

  const { project, application } = conversation;
  const otherPerson =
    conversation.starterId === user.id
      ? conversation.receiver
      : conversation.starter;

  const details = project
    ? {
        kind: "project" as const,
        title: project.title,
        people: [project.creator, ...project.members.map(({ user }) => user)]
          .map((member) => member.name)
          .join(", "),
        link: { href: `/projects/${project.id}`, label: "View project" },
      }
    : application
      ? {
          kind: "job" as const,
          title: application.job.title,
          people: otherPerson?.name ?? null,
          link: { href: `/jobs/${application.job.id}`, label: "View job" },
        }
      : {
          kind: "direct" as const,
          title: otherPerson?.name ?? "",
          people: null,
          link: otherPerson?.isActive
            ? { href: `/talent/${otherPerson.id}`, label: "View profile" }
            : null,
        };

  return (
    <>
      {/* The applicant comes here from the "accepted" notification */}
      {application?.userId === user.id && !application.applicantSeenAt && (
        <MarkApplicationsSeen ids={[application.id]} />
      )}

      <ChatWindow
        key={conversation.id}
        conversationId={conversation.id}
        user={{ id: user.id, name: user.name }}
        {...details}
        initialMessages={conversation.messages.map(toChatMessage)}
      />
    </>
  );
}
