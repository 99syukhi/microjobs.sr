import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import { MarketplaceHeader } from "@/components/layout/MarketplaceHeader";
import { ChatShell } from "@/components/messages/ChatShell";
import { getCurrentUser } from "@/lib/auth";
import { getInbox } from "@/lib/inbox";

export default async function MessagesLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <main className="mx-auto flex h-dvh max-w-6xl flex-col px-4 pb-4 sm:px-6 sm:pb-6">
      <MarketplaceHeader />
      <ChatShell initialInbox={await getInbox(user.id)}>{children}</ChatShell>
    </main>
  );
}
