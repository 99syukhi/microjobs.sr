import { getCurrentUser } from "@/lib/auth";
import { chatMessageSelect, toChatMessage, type ChatSync } from "@/lib/chat";
import { conversationAccess } from "@/lib/conversations";
import { prisma } from "@/lib/prisma";

/** Messages can be saved slightly out of order, so look back a little further. */
const OVERLAP = 10_000;

type Group = {
  project: { creatorId: string; members: { userId: string }[] };
  reads: { userId: string; lastReadAt: Date }[];
};

/** The date up to which everyone else in the group has read. */
function getGroupSeenUpTo({ project, reads }: Group, userId: string) {
  const others = [
    project.creatorId,
    ...project.members.map((member) => member.userId),
  ].filter((id) => id !== userId);

  const dates = others.map(
    (id) => reads.find((read) => read.userId === id)?.lastReadAt.getTime() ?? 0
  );

  const earliest = Math.min(...dates);
  return Number.isFinite(earliest) && earliest > 0 ? new Date(earliest) : null;
}

/**
 * Called every few seconds by an open chat. Returns messages newer than
 * "after" and marks messages from the other person as read.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ conversationId: string }> }
) {
  const user = await getCurrentUser();

  if (!user) {
    return Response.json({ error: "Not logged in." }, { status: 401 });
  }

  const { conversationId } = await params;

  const conversation = await prisma.conversation.findFirst({
    where: {
      id: conversationId,
      ...conversationAccess(user.id),
    },
    select: {
      id: true,
      project: {
        select: {
          creatorId: true,
          members: { where: { status: "ACCEPTED" }, select: { userId: true } },
        },
      },
      reads: { select: { userId: true, lastReadAt: true } },
    },
  });

  if (!conversation) {
    return Response.json({ error: "Conversation not found." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const after = Date.parse(body?.after) || 0;

  const [messages, lastSeen] = await Promise.all([
    prisma.message.findMany({
      where: {
        conversationId,
        createdAt: { gt: new Date(Math.max(0, after - OVERLAP)) },
      },
      orderBy: { createdAt: "asc" },
      select: chatMessageSelect,
    }),
    prisma.message.findFirst({
      where: { conversationId, senderId: user.id, readAt: { not: null } },
      orderBy: { createdAt: "desc" },
      select: { createdAt: true },
    }),
  ]);

  // Only mark what this response delivers (or an earlier one did).
  const newest = messages.at(-1);

  const { project, reads } = conversation;

  if (newest && project) {
    const ownRead = reads.find((read) => read.userId === user.id);

    if (!ownRead || ownRead.lastReadAt < newest.createdAt) {
      const lastReadAt = newest.createdAt;

      await prisma.conversationRead.upsert({
        where: { conversationId_userId: { conversationId, userId: user.id } },
        create: { conversationId, userId: user.id, lastReadAt },
        update: { lastReadAt },
      });
    }
  } else if (newest) {
    await prisma.message.updateMany({
      where: {
        conversationId,
        senderId: { not: user.id },
        readAt: null,
        createdAt: { lte: newest.createdAt },
      },
      data: { readAt: new Date() },
    });
  }

  const seenUpTo = project
    ? getGroupSeenUpTo({ project, reads }, user.id)
    : lastSeen?.createdAt;

  const result: ChatSync = {
    messages: messages.map(toChatMessage),
    seenUpTo: seenUpTo?.toISOString() ?? null,
  };

  return Response.json(result);
}
