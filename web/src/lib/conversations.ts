/** Projects the user owns or has joined. */
export function joinedProject(userId: string) {
  return {
    OR: [
      { creatorId: userId },
      { members: { some: { userId, status: "ACCEPTED" as const } } },
    ],
  };
}

/** One-to-one conversations of the user. */
export function directConversation(userId: string) {
  return { OR: [{ starterId: userId }, { receiverId: userId }] };
}

/**
 * Every conversation the user may read and write in. Project group chats have
 * no own member list: they belong to the owner and everyone who accepted.
 */
export function conversationAccess(userId: string) {
  return {
    OR: [...directConversation(userId).OR, { project: joinedProject(userId) }],
  };
}
