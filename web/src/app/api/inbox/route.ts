import { getCurrentUser } from "@/lib/auth";
import { getInbox, PREVIEW_COUNT } from "@/lib/inbox";

/** Keeps the dashboard message icon and, with ?all=1, the full list current. */
export async function GET(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return Response.json({ error: "Not logged in." }, { status: 401 });
  }

  const showAll = new URL(request.url).searchParams.has("all");
  const inbox = await getInbox(user.id, showAll ? undefined : PREVIEW_COUNT);

  return Response.json(inbox, {
    headers: { "Cache-Control": "no-store" },
  });
}
