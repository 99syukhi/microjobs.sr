export const MAX_MESSAGE_LENGTH = 2000;

export type ChatMessage = {
  id: string;
  content: string;
  senderId: string;
  senderName: string;
  /** ISO date */
  createdAt: string;
};

export type ChatSync = {
  messages: ChatMessage[];
  /** Everyone else in the chat has read your messages up to this ISO date. */
  seenUpTo: string | null;
};

export const chatMessageSelect = {
  id: true,
  content: true,
  senderId: true,
  createdAt: true,
  sender: { select: { name: true } },
} as const;

export function toChatMessage({
  sender,
  createdAt,
  ...message
}: {
  id: string;
  content: string;
  senderId: string;
  createdAt: Date;
  sender: { name: string };
}): ChatMessage {
  return {
    ...message,
    senderName: sender.name,
    createdAt: createdAt.toISOString(),
  };
}

export function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
