import NavBar from "@/app/components/navbar/navbar";
import JobItem from "./components/jobitem/jobitem";
import { jobsList } from "../data/jobs/data";
import { JobHero } from "../components/job-hero/job-hero";
import { JobSection } from "../components/job-section/job-section";
import { JobResponsibilities } from "../components/job-responsibilities/job-responsibilities";
import { JobList } from "../components/job-list/job-list";
import { JobPreviewCard } from "./components/jobitem/preview-card/job-preview-card";
import Footer from "../components/footer/footer";
import { HeroEntrance, HeroItem, ScrollParallax, ScrollReveal, StaggerGroup, StaggerItem } from "../components/motion/scroll-reveal";

export default function Jobs(){
    return(
            <main >
                <NavBar />
                <div className="min-h-screen bg-transparent">
                <header className="relative z-10 h-[400px] md:h-[500px] lg:h-[600px] flex justify-center items-center overflow-hidden">
                  {/* <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full bg-[#e8b346]/10 blur-[120px] pointer-events-none" /> */}
                    <ScrollParallax offset={35} scaleRange={[1.08, 1]} className="absolute inset-0">
                        <img
                            src="/assets/images/about-hero-bg.jpg"
                            alt=""
                            className="w-full h-full object-cover opacity-40"
                        />
                    </ScrollParallax>
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/40" />
            <div className="absolute inset-0 bg-gradient-to-r from-background/90 to-transparent" />
                  <HeroEntrance className="relative mx-auto max-w-3xl px-6 pt-20 pb-16 space-y-4">
                    <HeroItem variant="clipUp">
                      <span className="inline-block rounded-full bg-[#e8b346]/15 px-4 py-1.5 text-sm font-medium text-[#e8b346]">
                        Careers
                      </span>
                    </HeroItem>
                    <HeroItem variant="cinematic">
                      <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[white] leading-[1.1]">
                        Join Blacvolta
                      </h1>
                    </HeroItem>
                    <HeroItem variant="rise">
                      <p className="text-[#938578] text-lg max-w-xl">
                        Shape the future of culture-led marketing across Ghana and Africa. Explore open roles below.
                      </p>
                    </HeroItem>
                  </HeroEntrance>
                </header>
          
                <main className="mx-auto w-full px-3 md:px-6 pb-4 mb-20">
                  <ScrollReveal variant="clipUp">
                    <h2 className="text-white font-semibold text-4xl text-center mb-8">Available Jobs</h2>
                  </ScrollReveal>
                  <StaggerGroup staggerDelay={0.1} className="space-y-4 w-full grid justify-center grid-cols-[repeat(auto-fill,minmax(min(100%,420px),1fr))] ">
                    {jobsList.map((job) => (
                      <StaggerItem key={job.id} variant="cinematic" className="max-w-[420px] w-full">
                        <JobPreviewCard  job={job} />
                      </StaggerItem>
                    ))}
                  </StaggerGroup>
                </main>
                <Footer />
              </div>
              </main>
            );
        
        }
