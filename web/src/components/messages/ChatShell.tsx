"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import { ConversationAvatar } from "@/components/messages/ConversationAvatar";
import { ConversationPreview } from "@/components/messages/ConversationPreview";
import { useLiveData } from "@/hooks/useLiveData";
import type { Inbox } from "@/lib/inbox";

const INBOX_INTERVAL = 5_000;

/**
 * The conversation list with the open chat next to it.
 * Phones show one of the two at a time.
 */
export function ChatShell({
  initialInbox,
  children,
}: {
  initialInbox: Inbox;
  children: ReactNode;
}) {
  const { conversationId } = useParams<{ conversationId?: string }>();
  const { conversations } = useLiveData(
    "/api/inbox?all=1",
    initialInbox,
    true,
    INBOX_INTERVAL
  );

  return (
    <div className="mt-2 flex min-h-0 flex-1 overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
      <aside
        className={`${
          conversationId ? "hidden md:flex" : "flex"
        } w-full shrink-0 flex-col border-line md:w-80 md:border-r`}
      >
        <h1 className="border-b border-line px-5 py-4 font-display text-xl text-ink">
          Messages
        </h1>

        <nav className="min-h-0 flex-1 overflow-y-auto" aria-label="Conversations">
          {conversations.length === 0 && (
            <div className="px-5 py-10 text-center">
              <p className="font-medium text-ink">No conversations yet</p>
              <Link
                href="/talent"
                className="mt-2 inline-block text-sm font-medium text-emerald-700 hover:text-emerald-900"
              >
                Find talent
              </Link>
            </div>
          )}

          {conversations.map((conversation) => {
            const isOpen = conversation.id === conversationId;
            const isUnread = conversation.isUnread && !isOpen;

            return (
              <Link
                key={conversation.id}
                href={`/messages/${conversation.id}`}
                aria-current={isOpen ? "page" : undefined}
                className={`flex items-center gap-3 border-b border-line px-5 py-3.5 transition ${
                  isOpen ? "bg-emerald-100" : "hover:bg-bg-sunken"
                }`}
              >
                <ConversationAvatar
                  kind={conversation.kind}
                  name={conversation.name}
                />

                <span className="min-w-0 flex-1">
                  <span
                    className="block truncate text-sm font-medium text-ink"
                    data-no-translate
                  >
                    {conversation.name}
                  </span>

                  {conversation.personName && (
                    <span
                      className="block truncate text-xs text-emerald-700"
                      data-no-translate
                    >
                      {conversation.personName}
                    </span>
                  )}

                  <span
                    className={`mt-0.5 block truncate text-xs ${
                      isUnread ? "font-medium text-ink" : "text-ink-muted"
                    }`}
                  >
                    <ConversationPreview conversation={conversation} />
                  </span>
                </span>

                {isUnread && (
                  <span
                    role="img"
                    aria-label="Unread"
                    className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-700"
                  />
                )}
              </Link>
            );
          })}
        </nav>
      </aside>

      <section
        className={`${
          conversationId ? "flex" : "hidden md:flex"
        } min-w-0 flex-1 flex-col`}
      >
        {children}
      </section>
    </div>
  );
}
