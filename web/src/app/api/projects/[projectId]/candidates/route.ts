import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const MAX_RESULTS = 6;

/** People the project owner can still invite, optionally filtered by ?q=. */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const user = await getCurrentUser();

  if (!user) {
    return Response.json({ error: "Not logged in." }, { status: 401 });
  }

  const { projectId } = await params;
  const project = await prisma.project.findFirst({
    where: { id: projectId, creatorId: user.id },
    select: {
      members: {
        where: { status: { not: "DECLINED" } },
        select: { userId: true },
      },
    },
  });

  if (!project) {
    return Response.json({ error: "Project not found." }, { status: 404 });
  }

  const query = (new URL(request.url).searchParams.get("q") ?? "").trim();
  const contains = { contains: query, mode: "insensitive" as const };
  const lower = query.toLowerCase();

  // The same people as on the public Talent page.
  const people = await prisma.user.findMany({
    where: {
      isActive: true,
      skills: { isEmpty: false },
      id: { notIn: [user.id, ...project.members.map((member) => member.userId)] },
      ...(query && {
        OR: [
          { name: contains },
          { location: contains },
          {
            skills: {
              hasSome: [
                query,
                lower,
                lower.charAt(0).toUpperCase() + lower.slice(1),
                query.toUpperCase(),
              ],
            },
          },
        ],
      }),
    },
    orderBy: { createdAt: "desc" },
    take: MAX_RESULTS,
    select: { id: true, name: true, location: true, skills: true },
  });

  return Response.json(people, { headers: { "Cache-Control": "no-store" } });
}
