"use server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { conversationAccess } from "@/lib/conversations";
import {
  chatMessageSelect,
  MAX_MESSAGE_LENGTH,
  toChatMessage,
  type ChatMessage,
} from "@/lib/chat";

export async function getOrCreateConversation(otherUserId: string) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return {
      success: false,
      error: "You must be logged in.",
    };
  }

  if (currentUser.id === otherUserId) {
    return {
      success: false,
      error: "You cannot message yourself.",
    };
  }

  const otherUser = await prisma.user.findUnique({
    where: {
      id: otherUserId,
    },
    select: {
      id: true,
      isActive: true,
    },
  });

  if (!otherUser || !otherUser.isActive) {
    return {
      success: false,
      error: "This user is not available.",
    };
  }

  const existingConversation =
    await prisma.conversation.findFirst({
      where: {
        // Chats about a job are separate from the normal chat with a person.
        applicationId: null,
        OR: [
          {
            starterId: currentUser.id,
            receiverId: otherUserId,
          },
          {
            starterId: otherUserId,
            receiverId: currentUser.id,
          },
        ],
      },
      select: {
        id: true,
      },
    });

  if (existingConversation) {
    return {
      success: true,
      conversationId: existingConversation.id,
    };
  }

  const conversation = await prisma.conversation.create({
    data: {
      starterId: currentUser.id,
      receiverId: otherUserId,
    },
    select: {
      id: true,
    },
  });

  return {
    success: true,
    conversationId: conversation.id,
  };
}

type SendMessageResult =
  | { success: true; message: ChatMessage }
  | { success: false; error: string };

/**
 * The browser chooses the message id, so sending the same message again
 * after a lost connection does not create a duplicate.
 */
export async function sendMessage(
  conversationId: string,
  content: string,
  messageId: string
): Promise<SendMessageResult> {
  const currentUser = await getCurrentUser();

  if (!currentUser?.isActive) {
    return { success: false, error: "You must be logged in." };
  }

  const trimmed = content.trim();

  if (!trimmed) {
    return { success: false, error: "Message cannot be empty." };
  }

  if (trimmed.length > MAX_MESSAGE_LENGTH || !/^[0-9a-f]{32}$/.test(messageId)) {
    return { success: false, error: "This message could not be sent." };
  }

  const conversation = await prisma.conversation.findFirst({
    where: {
      id: conversationId,
      ...conversationAccess(currentUser.id),
    },
    select: {
      id: true,
    },
  });

  if (!conversation) {
    return { success: false, error: "Conversation not found." };
  }

  await prisma.message.createMany({
    data: [
      {
        id: messageId,
        content: trimmed,
        conversationId: conversation.id,
        senderId: currentUser.id,
      },
    ],
    skipDuplicates: true,
  });

  const message = await prisma.message.findFirst({
    where: {
      id: messageId,
      conversationId: conversation.id,
      senderId: currentUser.id,
    },
    select: chatMessageSelect,
  });

  if (!message) {
    return { success: false, error: "This message could not be sent." };
  }

  return { success: true, message: toChatMessage(message) };
}
