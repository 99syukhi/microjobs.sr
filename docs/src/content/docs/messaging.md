---
title: Messaging
description: Start conversations, send direct messages, and understand unread-message behavior.
---

Microjobs.sr provides one-to-one conversations, a chat for each accepted job application, and a group chat for each project. Messages are stored in PostgreSQL and are visible only to the people in the conversation.

## Start a conversation

1. Open **Talent**.
2. Search for and open an active person's profile.
3. Select **Message**.
4. If a conversation already exists, the website opens it.
5. Otherwise, the website creates a new conversation and opens it.

You must be logged in before a conversation can be created.

The server prevents:

- Messaging yourself.
- Messaging an inactive or missing user.
- Creating separate duplicate conversations between the same two people.

## View the inbox

Open **Dashboard → Messages** or select **View all messages** from the message panel. Job and project chats, and other conversations with at least one message, are listed next to the open chat, newest first. On phones, the list and the chat are separate screens.

Each row shows the other person's name or the job or project title, the latest message, and a dot when that message is unread. The list refreshes every 5 seconds while visible.

## Send a message

1. Open a conversation.
2. Type in the **Write a message...** box.
3. Press **Enter** or select the send button. **Shift + Enter** starts a new line. On phones, Enter starts a new line and the button sends.

The message appears immediately as **Sending...**, then **Sent**, and finally **Seen** or **Seen by everyone** when applicable. If it fails, select **Not sent. Try again**. The browser chooses the message identifier, so trying again cannot create a duplicate.

Messages can be up to 2,000 characters. The server verifies that the sender has access to the conversation before saving a message.

## Live updates

An open and visible chat asks the server for new messages every 3 seconds. It uses short requests instead of WebSockets, so it needs no extra service. Hidden tabs send none.

## Read state

- Direct conversations and job application chats use the optional **readAt** field on each Message.
- Project group chats use **ConversationRead** to track the read state of each participant.

While a chat is open and visible, incoming messages are marked as read. The sender sees **Seen** in one-to-one conversations or **Seen by everyone** when all other group participants have read the message.

## Conversation security

Access to conversations is restricted to:

- The starter and receiver of a direct conversation or job application chat.
- The project owner and accepted members of a project group chat.

If the user does not have access, the page returns not found. The send action and message synchronization endpoint repeat this access check.

## Current limitations

- Messages support text only; there are no file attachments.
- Messages cannot be edited, deleted, searched, or reported.
- Group chats exist only for projects. See [Projects](/projects/).
- There are no email or push notifications for new messages.

## Relevant files

| File | Purpose |
| --- | --- |
| web/src/app/messages/layout.tsx | Conversation list next to the open chat |
| web/src/app/messages/[conversationId]/page.tsx | Protected conversation details |
| web/src/app/api/conversations/[conversationId]/sync/route.ts | New messages and read updates |
| web/src/components/messages/ChatShell.tsx | Conversation list |
| web/src/components/messages/ChatWindow.tsx | Messages, sending, and live updates |
| web/src/components/messages/MessageButton.tsx | Starts or reuses a conversation |
| web/src/app/actions/messages.ts | Conversation creation and message sending |
| web/src/lib/conversations.ts | Conversation access and participant authorization |
| web/prisma/schema.prisma | Conversation and Message models |