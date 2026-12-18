import {
  conversationAccess,
  directConversation,
  joinedProject,
} from "@/lib/conversations";
import { prisma } from "@/lib/prisma";

/** How many conversations the dashboard shows. */
export const PREVIEW_COUNT = 3;

export type InboxConversation = {
  id: string;
  kind: "direct" | "job" | "project";
  /** The other person, or the title of the job or project. */
  name: string;
  /** Who a chat about a job is with. */
  personName: string | null;
  /** Null in a job or project chat without messages. */
  preview: string | null;
  /** Who wrote the last message. Only set in group chats. */
  senderName: string | null;
  isOwn: boolean;
  isUnread: boolean;
};

export type Inbox = {
  unreadCount: number;
  conversations: InboxConversation[];
};

async function countUnreadInGroups(userId: string) {
  const groups = await prisma.conversation.findMany({
    where: { project: joinedProject(userId) },
    select: {
      id: true,
      reads: { where: { userId }, select: { lastReadAt: true } },
    },
  });

  const counts = await Promise.all(
    groups.map(({ id, reads }) =>
      prisma.message.count({
        where: {
          conversationId: id,
          senderId: { not: userId },
          createdAt: { gt: reads[0]?.lastReadAt ?? new Date(0) },
        },
      })
    )
  );

  return counts.reduce((total, count) => total + count, 0);
}

/** Unread message count and conversations, most recent first. */
export async function getInbox(
  userId: string,
  limit?: number
): Promise<Inbox> {
  const [unreadDirect, unreadInGroups, conversations] = await Promise.all([
    prisma.message.count({
      where: {
        conversation: directConversation(userId),
        senderId: { not: userId },
        readAt: null,
      },
    }),
    countUnreadInGroups(userId),
    prisma.conversation.findMany({
      where: {
        AND: [
          conversationAccess(userId),
          // Job and project chats are listed before the first message.
          {
            OR: [
              { messages: { some: {} } },
              { projectId: { not: null } },
              { applicationId: { not: null } },
            ],
          },
        ],
      },
      select: {
        id: true,
        createdAt: true,
        starterId: true,
        starter: { select: { name: true } },
        receiver: { select: { name: true } },
        project: { select: { title: true } },
        application: { select: { job: { select: { title: true } } } },
        reads: { where: { userId }, select: { lastReadAt: true } },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: {
            content: true,
            senderId: true,
            readAt: true,
            createdAt: true,
            sender: { select: { name: true } },
          },
        },
      },
    }),
  ]);

  const lastActivity = (conversation: (typeof conversations)[number]) =>
    (conversation.messages[0]?.createdAt ?? conversation.createdAt).getTime();

  return {
    unreadCount: unreadDirect + unreadInGroups,
    conversations: conversations
      .sort((a, b) => lastActivity(b) - lastActivity(a))
      .slice(0, limit)
      .map((conversation) => {
        const { id, project, reads, messages } = conversation;
        const last = messages.at(0);
        const job = conversation.application?.job;
        const otherPerson =
          conversation.starterId === userId
            ? conversation.receiver
            : conversation.starter;
        const isRead = project
          ? last && reads[0] && last.createdAt <= reads[0].lastReadAt
          : last?.readAt;

        return {
          id,
          kind: project ? "project" : job ? "job" : "direct",
          name: project?.title ?? job?.title ?? otherPerson?.name ?? "",
          personName: job ? (otherPerson?.name ?? null) : null,
          preview: last?.content.slice(0, 100) ?? null,
          senderName: project && last ? last.sender.name : null,
          isOwn: last?.senderId === userId,
          isUnread: Boolean(last && last.senderId !== userId && !isRead),
        };
      }),
  };
}
