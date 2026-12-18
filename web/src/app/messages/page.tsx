import { MessageCircle } from "lucide-react";

/** Shown next to the conversation list until one is opened. */
export default function MessagesPage() {
  return (
    <div className="grid flex-1 place-items-center p-6 text-center">
      <div>
        <MessageCircle size={32} className="mx-auto text-emerald-700" />
        <p className="mt-4 text-sm text-ink-muted">
          Choose a conversation to start chatting.
        </p>
      </div>
    </div>
  );
}
