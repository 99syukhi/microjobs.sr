"use server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

type CreateProjectResult =
  | {
      success: true;
      projectId: string;
    }
  | {
      success: false;
      error: string;
    };

type InvitationResult =
  | {
      success: true;
    }
  | {
      success: false;
      error: string;
    };

export async function createProject(
  title: string,
  description: string,
  type: "COLLABORATION" | "MENTORSHIP",
  talentId: string
): Promise<CreateProjectResult> {
  const user = await getCurrentUser();

  if (!user) {
    return {
      success: false,
      error: "You must be logged in to create a project.",
    };
  }

  if (user.id === talentId) {
    return {
      success: false,
      error: "You cannot create a project with yourself.",
    };
  }

  const cleanTitle = title.trim();
  const cleanDescription = description.trim();

  if (!cleanTitle) {
    return {
      success: false,
      error: "Please enter a project title.",
    };
  }

  if (cleanTitle.length < 5) {
    return {
      success: false,
      error: "Project title must be at least 5 characters.",
    };
  }

  if (!cleanDescription) {
    return {
      success: false,
      error: "Please describe the project.",
    };
  }

  if (cleanDescription.length < 20) {
    return {
      success: false,
      error: "Project description must be at least 20 characters.",
    };
  }

  if (!["COLLABORATION", "MENTORSHIP"].includes(type)) {
    return {
      success: false,
      error: "Invalid project type.",
    };
  }

  const talent = await prisma.user.findUnique({
    where: {
      id: talentId,
    },
    select: {
      id: true,
      isActive: true,
    },
  });

  if (!talent || !talent.isActive) {
    return {
      success: false,
      error: "This talent is no longer available.",
    };
  }

  try {
    const project = await prisma.project.create({
      data: {
        title: cleanTitle,
        description: cleanDescription,
        type,
        creatorId: user.id,

        members: {
          create: {
            userId: talentId,
            role: "MEMBER",
            status: "PENDING",
          },
        },
      },
      select: {
        id: true,
      },
    });

    return {
      success: true,
      projectId: project.id,
    };
  } catch (error) {
    console.error("Failed to create project:", error);

    return {
      success: false,
      error: "Something went wrong while creating the project.",
    };
  }
}

/** Accepting also adds the person to the project's group chat. */
export async function acceptProjectInvitation(
  projectId: string
): Promise<InvitationResult> {
  return answerInvitation(projectId, "ACCEPTED");
}

export async function declineProjectInvitation(
  projectId: string
): Promise<InvitationResult> {
  return answerInvitation(projectId, "DECLINED");
}

async function answerInvitation(
  projectId: string,
  status: "ACCEPTED" | "DECLINED"
): Promise<InvitationResult> {
  const user = await getCurrentUser();

  if (!user?.isActive) {
    return {
      success: false,
      error: "You must be logged in.",
    };
  }

  const now = new Date();

  const answered = await prisma.$transaction(async (tx) => {
    const { count } = await tx.projectMember.updateMany({
      where: { projectId, userId: user.id, status: "PENDING" },
      data: { status, respondedAt: now, ownerSeenAt: null },
    });

    if (count === 0) {
      return false;
    }

    if (status === "ACCEPTED") {
      const { id: conversationId } = await tx.conversation.upsert({
        where: { projectId },
        create: { projectId },
        update: {},
      });

      // Earlier messages can be read, but do not count as unread.
      await tx.conversationRead.upsert({
        where: { conversationId_userId: { conversationId, userId: user.id } },
        create: { conversationId, userId: user.id, lastReadAt: now },
        update: { lastReadAt: now },
      });
    }

    return true;
  });

  if (!answered) {
    return {
      success: false,
      error: "This invitation is no longer available.",
    };
  }

  return {
    success: true,
  };
}

/** The project owner invites someone, or asks again after they declined. */
export async function inviteToProject(
  projectId: string,
  talentId: string
): Promise<InvitationResult> {
  const user = await getCurrentUser();

  if (!user?.isActive) {
    return {
      success: false,
      error: "You must be logged in.",
    };
  }

  const [project, talent] = await Promise.all([
    prisma.project.findFirst({
      where: { id: projectId, creatorId: user.id, status: "ACTIVE" },
      select: { id: true },
    }),
    prisma.user.findFirst({
      where: { id: talentId, isActive: true },
      select: { id: true },
    }),
  ]);

  if (!project || !talent || talent.id === user.id) {
    return {
      success: false,
      error: "This person cannot be invited.",
    };
  }

  const invited = await prisma.projectMember.createMany({
    data: [{ projectId, userId: talentId }],
    skipDuplicates: true,
  });

  if (invited.count === 0) {
    await prisma.projectMember.updateMany({
      where: { projectId, userId: talentId, status: "DECLINED" },
      data: { status: "PENDING", respondedAt: null, ownerSeenAt: null },
    });
  }

  return {
    success: true,
  };
}

/** Clears the owner's notifications about answers they have now looked at. */
export async function markProjectResponsesSeen(memberIds: string[]) {
  const user = await getCurrentUser();

  if (!user || !Array.isArray(memberIds)) {
    return;
  }

  await prisma.projectMember.updateMany({
    where: {
      id: { in: memberIds },
      project: { creatorId: user.id },
      respondedAt: { not: null },
      ownerSeenAt: null,
    },
    data: { ownerSeenAt: new Date() },
  });
}
