import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { DistrictStrip } from "@/components/sections/DistrictStrip";
import { TrustStats } from "@/components/sections/TrustStats";
import { JobsPreview } from "@/components/sections/JobsPreview";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { TalentSection } from "@/components/sections/TalentSection";
import { WhyMicrojobs } from "@/components/sections/WhyMicrojobs";
import { ClosingCta } from "@/components/sections/ClosingCta";
import { getHomeData } from "@/lib/home";

export default async function HomePage() {
  const data = await getHomeData();

  return (
    <>
      <Navbar />
      <main id="top-content">
        <Hero />
        <DistrictStrip />
        {data && <TrustStats stats={data.stats} />}
        {data && <JobsPreview jobs={data.jobs} />}
        <ProjectsSection />
        {data && <TalentSection talent={data.talent} />}
        <WhyMicrojobs />
        <ClosingCta />
      </main>
      <Footer />
    </>
  );
}
