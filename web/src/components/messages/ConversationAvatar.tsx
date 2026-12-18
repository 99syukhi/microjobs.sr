import { BriefcaseBusiness, Users } from "lucide-react";

import { getInitials } from "@/lib/chat";
import type { InboxConversation } from "@/lib/inbox";

/** Initials for a person, or an icon for a job or project chat. */
export function ConversationAvatar({
  kind,
  name,
}: Pick<InboxConversation, "kind" | "name">) {
  return (
    <span
      aria-hidden="true"
      data-no-translate
      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-100 text-sm font-semibold text-emerald-800"
    >
      {kind === "project" ? (
        <Users size={18} />
      ) : kind === "job" ? (
        <BriefcaseBusiness size={18} />
      ) : (
        getInitials(name)
      )}
    </span>
  );
}
