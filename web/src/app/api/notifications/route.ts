import { getCurrentUser } from "@/lib/auth";
import { getJobNotifications } from "@/lib/notifications";

/** Keeps the notification bell on an open dashboard current. */
export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return Response.json({ error: "Not logged in." }, { status: 401 });
  }

  return Response.json(await getJobNotifications(user.id), {
    headers: { "Cache-Control": "no-store" },
  });
}
