import { ReactNode } from "react";
import { ScrollReveal } from "@/app/components/motion/scroll-reveal";

interface JobSectionProps {
  title: string;
  children: ReactNode;
}

export const JobSection = ({ title, children }: JobSectionProps) => (
  <ScrollReveal variant="cinematic">
    <section className="space-y-2 lg:space-y-5">
      <h2 className="text-2xl font-bold text-[white] tracking-tight">{title}</h2>
      {children}
    </section>
  </ScrollReveal>
);
