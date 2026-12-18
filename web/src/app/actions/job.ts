"use server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

/** Cleans and checks the fields of the job form. */
function validateJob(
  title: string,
  description: string,
  budget: string,
  location: string,
  skills: string[]
) {
  const cleanTitle = title.trim();
  const cleanDescription = description.trim();
  const cleanLocation = location.trim();
  const cleanSkills = skills
    .map((skill) => skill.trim())
    .filter(Boolean);

  const parsedBudget = Number(budget);

  if (!cleanTitle) {
    return {
      success: false as const,
      error: "Please enter a job title.",
    };
  }

  if (cleanTitle.length < 5) {
    return {
      success: false as const,
      error: "Job title must be at least 5 characters.",
    };
  }

  if (!cleanDescription) {
    return {
      success: false as const,
      error: "Please describe the job.",
    };
  }

  if (cleanDescription.length < 20) {
    return {
      success: false as const,
      error: "Description must be at least 20 characters.",
    };
  }

  if (!Number.isFinite(parsedBudget) || parsedBudget <= 0) {
    return {
      success: false as const,
      error: "Please enter a valid budget.",
    };
  }

  if (cleanSkills.length > 10) {
    return {
      success: false as const,
      error: "You can add up to 10 skills.",
    };
  }

  return {
    success: true as const,
    data: {
      title: cleanTitle,
      description: cleanDescription,
      budget: Math.round(parsedBudget),
      location: cleanLocation || null,
      skills: cleanSkills,
    },
  };
}

export async function createJob(
  title: string,
  description: string,
  budget: string,
  location: string,
  skills: string[]
) {
  const user = await getCurrentUser();

  if (!user) {
    return {
      success: false,
      error: "You must be logged in to post a job.",
    };
  }

  const job = validateJob(title, description, budget, location, skills);

  if (!job.success) {
    return job;
  }

  try {
    await prisma.job.create({
      data: {
        ...job.data,
        creatorId: user.id,
      },
    });
  } catch (error) {
    console.error("Failed to create job:", error);

    return {
      success: false,
      error: "Something went wrong while posting the job.",
    };
  }

  redirect("/jobs");
}

export async function updateJob(
  jobId: string,
  title: string,
  description: string,
  budget: string,
  location: string,
  skills: string[]
) {
  const user = await getCurrentUser();

  if (!user?.isActive) {
    return {
      success: false,
      error: "You must be logged in.",
    };
  }

  const job = validateJob(title, description, budget, location, skills);

  if (!job.success) {
    return job;
  }

  try {
    const { count } = await prisma.job.updateMany({
      where: { id: jobId, creatorId: user.id },
      data: job.data,
    });

    if (count === 0) {
      return {
        success: false,
        error: "This job no longer exists.",
      };
    }

    // AI scores were based on the old text.
    await prisma.jobMatch.deleteMany({ where: { jobId } });
  } catch (error) {
    console.error("Failed to update job:", error);

    return {
      success: false,
      error: "Something went wrong. Please try again.",
    };
  }

  redirect(`/jobs/${jobId}`);
}

/** Lets the owner close or reopen a listing, unless an administrator closed it. */
export async function setJobOpen(jobId: string, open: boolean) {
  const user = await getCurrentUser();

  if (!user?.isActive) {
    return { success: false, error: "You must be logged in." };
  }

  const { count } = await prisma.job.updateMany({
    where: { id: jobId, creatorId: user.id, closedByAdmin: false },
    data: { status: open ? "OPEN" : "CLOSED" },
  });

  return count > 0
    ? { success: true }
    : { success: false, error: "This listing cannot be changed." };
}

type ApplyToJobResult =
  | {
      success: true;
    }
  | {
      success: false;
      error: string;
    };

export async function applyToJob(
  jobId: string
): Promise<ApplyToJobResult> {
  const user = await getCurrentUser();

  if (!user) {
    return {
      success: false,
      error: "You must be logged in to apply for a job.",
    };
  }

  const job = await prisma.job.findUnique({
    where: {
      id: jobId,
    },
    select: {
      id: true,
      creatorId: true,
      status: true,
    },
  });

  if (!job) {
    return {
      success: false,
      error: "This job no longer exists.",
    };
  }

  if (job.creatorId === user.id) {
    return {
      success: false,
      error: "You cannot apply to your own job.",
    };
  }

  if (job.status !== "OPEN") {
    return {
      success: false,
      error: "This job is no longer accepting applications.",
    };
  }

  const existingApplication = await prisma.jobApplication.findUnique({
    where: {
      jobId_userId: {
        jobId,
        userId: user.id,
      },
    },
  });

  if (existingApplication) {
    return {
      success: false,
      error: "You have already applied to this job.",
    };
  }

  try {
    await prisma.jobApplication.create({
      data: {
        jobId,
        userId: user.id,
      },
    });

    return {
      success: true,
    };
  } catch (error) {
    console.error("Failed to apply to job:", error);

    return {
      success: false,
      error: "Something went wrong while applying to this job.",
    };
  }
}