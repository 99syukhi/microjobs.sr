import { findMatches } from "@/app/actions/matching";

export const maxDuration = 60;

/**
 * Background scoring from the dashboard. A server action would make other
 * actions on the page, such as logging out, wait until the AI is done.
 */
export async function POST() {
  return Response.json(await findMatches());
}
