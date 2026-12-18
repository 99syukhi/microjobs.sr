import type { InboxConversation } from "@/lib/inbox";

/** The last message of a conversation, with who wrote it. */
export function ConversationPreview({
  conversation: { preview, isOwn, senderName },
}: {
  conversation: InboxConversation;
}) {
  if (preview === null) {
    return <span>New chat. Say hello!</span>;
  }

  return (
    <>
      {isOwn ? (
        <span>You: </span>
      ) : (
        senderName && <span data-no-translate>{senderName}: </span>
      )}
      <span data-no-translate>{preview}</span>
    </>
  );
}
