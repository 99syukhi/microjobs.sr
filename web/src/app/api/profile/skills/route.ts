import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MAX_SKILLS, normalizeSkill } from "@/lib/skills";

/** Adds one skill that was found in the user's own CV to their public profile. */
export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user?.isActive) {
    return Response.json({ error: "You must be logged in." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const profile = await prisma.matchProfile.findUnique({
    where: { userId: user.id },
    select: { cvSkills: true },
  });
  const skill = profile?.cvSkills.find((item) => item === body?.skill);

  if (!skill) {
    return Response.json({ error: "Skill not found." }, { status: 400 });
  }

  const alreadyAdded = user.skills.some(
    (item) => normalizeSkill(item) === normalizeSkill(skill)
  );

  if (!alreadyAdded) {
    if (user.skills.length >= MAX_SKILLS) {
      return Response.json(
        { error: "You can add up to 10 skills." },
        { status: 400 }
      );
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { skills: { push: skill } },
    });
  }

  return Response.json({ success: true });
}
