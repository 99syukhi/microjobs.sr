import { notFound, redirect } from "next/navigation";

import { CreateJobForm } from "@/components/jobs/CreateJobForm";
import { MarketplaceHeader } from "@/components/layout/MarketplaceHeader";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface EditJobPageProps {
  params: Promise<{
    jobId: string;
  }>;
}

export default async function EditJobPage({ params }: EditJobPageProps) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const { jobId } = await params;

  const job = await prisma.job.findFirst({
    where: { id: jobId, creatorId: user.id },
    select: {
      id: true,
      title: true,
      description: true,
      budget: true,
      location: true,
      skills: true,
    },
  });

  if (!job) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-4xl px-4 pb-16 sm:px-6">
      <MarketplaceHeader
        title="Edit listing"
        description="Changes are visible right away, also to people who already applied."
      />

      <div className="mt-8 rounded-2xl border border-line bg-bg-raised p-6 sm:p-8">
        <CreateJobForm job={job} />
      </div>
    </main>
  );
}
