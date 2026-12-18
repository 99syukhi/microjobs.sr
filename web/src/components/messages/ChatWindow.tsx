"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import Link from "next/link";
import { ArrowDown, ArrowLeft, Send } from "lucide-react";

import { sendMessage } from "@/app/actions/messages";
import { ConversationAvatar } from "@/components/messages/ConversationAvatar";
import { refreshLiveData } from "@/hooks/useLiveData";
import { useLanguage } from "@/i18n/LanguageProvider";
import {
  MAX_MESSAGE_LENGTH,
  type ChatMessage,
  type ChatSync,
} from "@/lib/chat";
import type { InboxConversation } from "@/lib/inbox";

const SYNC_INTERVAL = 3_000;
const FAILURES_BEFORE_WARNING = 3;

type OutgoingMessage = ChatMessage & { failed: boolean };

type ChatWindowProps = {
  conversationId: string;
  user: { id: string; name: string };
  kind: InboxConversation["kind"];
  /** The other person, or the title of the job or project. */
  title: string;
  /** Who is in a job or project chat. */
  people: string | null;
  link: { href: string; label: string } | null;
  initialMessages: ChatMessage[];
};

/** Made in the browser, so a retry can never post the same message twice. */
function createMessageId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("");
}

function mergeMessages(current: ChatMessage[], incoming: ChatMessage[]) {
  const known = new Set(current.map((message) => message.id));
  const added = incoming.filter((message) => !known.has(message.id));

  if (added.length === 0) return current;

  return [...current, ...added].sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt)
  );
}

export function ChatWindow({
  conversationId,
  user,
  kind,
  title,
  people,
  link,
  initialMessages,
}: ChatWindowProps) {
  const userId = user.id;
  const isGroup = kind === "project";
  const { language } = useLanguage();

  const [messages, setMessages] = useState(initialMessages);
  const [outgoing, setOutgoing] = useState<OutgoingMessage[]>([]);
  const [seenUpTo, setSeenUpTo] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [offline, setOffline] = useState(false);
  const [hasNewBelow, setHasNewBelow] = useState(false);

  // Times depend on the visitor's time zone, so messages render in the browser.
  const [mounted, setMounted] = useState(false);

  const scrollArea = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const atBottom = useRef(true);
  const latest = useRef<string | null>(null);

  latest.current = messages.at(-1)?.createdAt ?? null;

  const scrollToBottom = useCallback(() => {
    const area = scrollArea.current;
    if (area) area.scrollTop = area.scrollHeight;
    atBottom.current = true;
    setHasNewBelow(false);
  }, []);

  useEffect(() => setMounted(true), []);

  // Fetch new messages while the chat is visible.
  useEffect(() => {
    let active = true;
    let syncing = false;
    let failures = 0;

    async function sync() {
      if (syncing || document.visibilityState !== "visible") return;
      syncing = true;

      try {
        const response = await fetch(
          `/api/conversations/${conversationId}/sync`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ after: latest.current }),
          }
        );

        if (!response.ok) throw new Error(`Sync failed: ${response.status}`);

        const result: ChatSync = await response.json();
        if (!active) return;

        failures = 0;
        setOffline(false);
        setSeenUpTo(result.seenUpTo);
        setMessages((current) => mergeMessages(current, result.messages));
      } catch {
        failures += 1;
        if (active && failures >= FAILURES_BEFORE_WARNING) setOffline(true);
      } finally {
        syncing = false;
      }
    }

    sync();
    const timer = setInterval(sync, SYNC_INTERVAL);
    document.addEventListener("visibilitychange", sync);

    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [conversationId]);

  // Follow the conversation, unless the user is reading older messages.
  const lastMessage = messages.at(-1);

  useLayoutEffect(() => {
    if (atBottom.current) {
      scrollToBottom();
    } else if (lastMessage && lastMessage.senderId !== userId) {
      setHasNewBelow(true);
    }
  }, [lastMessage, outgoing.length, mounted, userId, scrollToBottom]);

  // Let the text box grow with the message.
  useLayoutEffect(() => {
    const element = input.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight + 2}px`;
    if (atBottom.current) scrollToBottom();
  }, [draft, scrollToBottom]);

  async function deliver(message: OutgoingMessage) {
    const result = await sendMessage(
      conversationId,
      message.content,
      message.id
    ).catch(() => null);

    if (result?.success) {
      setMessages((current) => mergeMessages(current, [result.message]));
      setOutgoing((current) => current.filter(({ id }) => id !== message.id));
      refreshLiveData();
    } else {
      setOutgoing((current) =>
        current.map((item) =>
          item.id === message.id ? { ...item, failed: true } : item
        )
      );
    }
  }

  function send() {
    const content = draft.trim();
    if (!content) return;

    const message: OutgoingMessage = {
      id: createMessageId(),
      content,
      senderId: userId,
      senderName: user.name,
      createdAt: new Date().toISOString(),
      failed: false,
    };

    atBottom.current = true;
    setOutgoing((current) => [...current, message]);
    setDraft("");
    input.current?.focus();
    deliver(message);
  }

  function retry(message: OutgoingMessage) {
    const next = { ...message, failed: false };
    setOutgoing((current) =>
      current.map((item) => (item.id === message.id ? next : item))
    );
    deliver(next);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    send();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // On phones, Enter starts a new line and the button sends.
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing &&
      !window.matchMedia("(pointer: coarse)").matches
    ) {
      event.preventDefault();
      send();
    }
  }

  function handleScroll() {
    const area = scrollArea.current;
    if (!area) return;
    atBottom.current =
      area.scrollHeight - area.scrollTop - area.clientHeight < 60;
    if (atBottom.current) setHasNewBelow(false);
  }

  const locale = language === "nl" ? "nl-NL" : "en-GB";

  function formatDay(date: Date) {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return language === "nl" ? "Vandaag" : "Today";
    }

    if (date.toDateString() === yesterday.toDateString()) {
      return language === "nl" ? "Gisteren" : "Yesterday";
    }

    return date.toLocaleDateString(locale, {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  const delivered = new Set(messages.map((message) => message.id));
  const visible: (ChatMessage & { failed?: boolean })[] = [
    ...messages,
    ...outgoing.filter((message) => !delivered.has(message.id)),
  ];
  const lastOwnId = messages.findLast(
    (message) => message.senderId === userId
  )?.id;

  return (
    <>
      <header className="flex items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
        <Link
          href="/messages"
          aria-label="Back to messages"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-ink-muted hover:text-emerald-700 md:hidden"
        >
          <ArrowLeft size={18} />
        </Link>

        <ConversationAvatar kind={kind} name={title} />

        <div className="min-w-0">
          <h2 className="truncate font-display text-lg text-ink" data-no-translate>
            {title}
          </h2>

          {people && (
            <p className="truncate text-xs text-ink-muted" data-no-translate>
              {people}
            </p>
          )}

          {link && (
            <Link
              href={link.href}
              className="text-xs text-emerald-700 hover:text-emerald-900"
            >
              {link.label}
            </Link>
          )}
        </div>
      </header>

      <div className="relative min-h-0 flex-1">
        <div
          ref={scrollArea}
          onScroll={handleScroll}
          role="log"
          aria-label="Conversation"
          className="h-full overflow-y-auto px-4 py-5 sm:px-5"
        >
          {mounted && visible.length === 0 && (
            <div className="grid h-full place-items-center text-center">
              <p className="text-sm text-ink-muted">Start the conversation</p>
            </div>
          )}

          {mounted &&
            visible.map((message, index) => {
              const date = new Date(message.createdAt);
              const previous = visible[index - 1];
              const isNewDay =
                !previous ||
                new Date(previous.createdAt).toDateString() !==
                  date.toDateString();
              const isMine = message.senderId === userId;
              const isSending = !delivered.has(message.id);
              const isGrouped =
                !isNewDay && previous?.senderId === message.senderId;

              return (
                <Fragment key={message.id}>
                  {isNewDay && (
                    <p
                      className="my-4 text-center text-xs text-ink-muted"
                      data-no-translate
                    >
                      {formatDay(date)}
                    </p>
                  )}

                  <div
                    className={`flex flex-col ${isGrouped ? "mt-1" : "mt-3"} ${
                      isMine ? "items-end" : "items-start"
                    }`}
                  >
                    {isGroup && !isMine && !isGrouped && (
                      <p
                        className="mb-1 ml-1 text-xs font-medium text-emerald-700"
                        data-no-translate
                      >
                        {message.senderName}
                      </p>
                    )}

                    <div
                      data-no-translate
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 sm:max-w-[70%] ${
                        isMine
                          ? "rounded-br-md bg-emerald-800 text-white"
                          : "rounded-bl-md bg-bg-sunken text-ink"
                      } ${isSending ? "opacity-70" : ""}`}
                    >
                      <p className="whitespace-pre-wrap break-words text-sm leading-relaxed [overflow-wrap:anywhere]">
                        {message.content}
                      </p>

                      <p
                        className={`mt-1 text-right text-[11px] ${
                          isMine ? "text-emerald-100" : "text-ink-muted"
                        }`}
                      >
                        {date.toLocaleTimeString(locale, {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>

                    {isMine && message.failed ? (
                      <button
                        type="button"
                        onClick={() => retry({ ...message, failed: true })}
                        className="mt-1 text-xs font-medium text-red-600 hover:underline"
                      >
                        Not sent. Try again
                      </button>
                    ) : isSending ? (
                      <span className="mt-1 text-xs text-ink-muted">Sending...</span>
                    ) : (
                      message.id === lastOwnId && (
                        <span className="mt-1 text-xs text-ink-muted">
                          {seenUpTo && message.createdAt <= seenUpTo
                            ? isGroup
                              ? "Seen by everyone"
                              : "Seen"
                            : "Sent"}
                        </span>
                      )
                    )}
                  </div>
                </Fragment>
              );
            })}
        </div>

        {hasNewBelow && (
          <button
            type="button"
            onClick={scrollToBottom}
            className="absolute bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-emerald-800 px-4 py-2 text-xs font-medium text-white shadow-lg hover:bg-emerald-900"
          >
            <ArrowDown size={14} aria-hidden="true" />
            <span>New message</span>
          </button>
        )}
      </div>

      {offline && (
        <p role="status" className="bg-gold-100 px-5 py-2 text-center text-xs text-ink">
          Connection lost. Trying again...
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="flex items-end gap-3 border-t border-line p-3 sm:p-4"
      >
        <textarea
          ref={input}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Write a message..."
          aria-label="Write a message..."
          maxLength={MAX_MESSAGE_LENGTH}
          rows={1}
          className="max-h-32 min-h-[46px] flex-1 resize-none rounded-xl border border-line bg-bg-sunken px-4 py-3 text-base leading-5 text-ink outline-none transition placeholder:text-ink-muted focus:border-emerald-500 sm:text-sm"
        />

        <button
          type="submit"
          disabled={!draft.trim()}
          aria-label="Send message"
          className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-xl bg-emerald-800 text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Send size={18} />
        </button>
      </form>
    </>
  );
}
