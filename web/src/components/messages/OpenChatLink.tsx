import Link from "next/link";
import { MessageCircle } from "lucide-react";

export function OpenChatLink({ conversationId }: { conversationId: string }) {
  return (
    <Link
      href={`/messages/${conversationId}`}
      className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-emerald-700 px-4 text-sm font-medium text-white transition hover:bg-emerald-900"
    >
      <MessageCircle size={16} aria-hidden="true" />
      <span>Open chat</span>
    </Link>
  );
}
