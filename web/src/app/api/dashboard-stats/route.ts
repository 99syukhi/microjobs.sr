import { getCurrentUser } from "@/lib/auth";
import { getDashboardStats } from "@/lib/stats";

/** Lets an open dashboard refresh its numbers without reloading. */
export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return Response.json({ error: "Not logged in." }, { status: 401 });
  }

  return Response.json(await getDashboardStats(user), {
    headers: { "Cache-Control": "no-store" },
  });
}
