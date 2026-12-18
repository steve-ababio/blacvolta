'use client';

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Compass,
  Users,
  TrendingUp,
  Sparkles,
  CreditCard,
  Megaphone,
  Award,
  ShoppingBag,
  Mail,
  Phone,
  MapPin,
  Loader2,
  Send,
  CheckCircle,
  AlertCircle,
  ArrowUpRight,
  Mic2,
  Briefcase,
  Globe,
  LineChart,
} from "lucide-react";
import NavBar from "../components/navbar/navbar";
import Footer from "../components/footer/footer";
import InteractiveMap from "../components/interactive-map/interactive-map";
import Partners from "../bv-card/components/partners/partners.component";
import { PartnerType } from "../types/enums";
import { bvteam } from "../data/team/data";
import {
  HeroEntrance,
  HeroItem,
  ScrollReveal,
  StaggerGroup,
  StaggerItem,
} from "../components/motion/scroll-reveal";

const CORE_VALUES = [
  {
    icon: Compass,
    title: "Culture",
    description: "Documenting & shaping Africa's creative pulse.",
  },
  {
    icon: Users,
    title: "Community",
    description: "Connecting creators, brands & cities worldwide.",
  },
  {
    icon: TrendingUp,
    title: "Commerce",
    description: "Turning cultural visibility into lasting capital.",
  },
];

const STATS = [
  { value: "$2T+", label: "Global creative economy" },
  { value: "15+ yrs", label: "Enterprise leadership rigor" },
  { value: "4", label: "Integrated cultural verticals" },
  { value: "100+", label: "Partner venues & experiences" },
];

const ECOSYSTEM_VERTICALS = [
  {
    icon: CreditCard,
    title: "BlacVolta Lifestyle Program",
    tag: "Discovery & Visa Card",
    description:
      "A unified digital and payments ecosystem combining lifestyle discovery, cultural storytelling, and prepaid card infrastructure across cities.",
  },
  {
    icon: Megaphone,
    title: "BV Social",
    tag: "Brand Strategy & Media",
    description:
      "Our digital marketing and brand strategy arm partnering with corporate, hospitality, entertainment, and real estate leaders to drive authentic cultural relevance.",
  },
  {
    icon: Award,
    title: "FIA Talent Agency",
    tag: "Talent Management",
    description:
      "A next-generation agency representing creatives, influencers, and cultural voices — building sustainable personal brands and commercial growth.",
  },
  {
    icon: ShoppingBag,
    title: "BlacVolta Merch & E-Commerce",
    tag: "Direct Commerce",
    description:
      "A merchandise and digital commerce division enabling creators and lifestyle brands to design products, launch drops, and distribute at scale.",
  },
  {
    icon: Sparkles,
    title: "Global Cultural Moments",
    tag: "Grammys & AfroFuture",
    description:
      "Documenting and amplifying defining moments across the continent and diaspora — bridging global stages with African creativity.",
  },
  {
    icon: TrendingUp,
    title: "Beyond Commerce",
    tag: "Long-Term Infrastructure",
    description:
      "Africa does not lack talent — it lacks structured infrastructure. We are building an integrated engine for digital ownership and financial inclusion.",
  },
];

const RENAISSANCE_AUDIENCES = [
  {
    icon: Mic2,
    label: "To Creators",
    description:
      "Monetize your voice, expand your audience, and build sustainable creative enterprise.",
  },
  {
    icon: Briefcase,
    label: "To Brands",
    description:
      "Connect authentically with culture through curated storytelling, media, and live moments.",
  },
  {
    icon: Globe,
    label: "To Cities",
    description:
      "Transform hospitality, nightlife, and events into unified lifestyle destinations.",
  },
  {
    icon: LineChart,
    label: "To Investors",
    description:
      "Back the digital, media, and payments backbone of Africa's creative economy.",
  },
];

function TiltBvCard() {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const hovered = useMotionValue(0);

  const springConfig = { stiffness: 240, damping: 24, mass: 0.55 };
  const rotateX = useSpring(
    useTransform(mouseY, [-0.5, 0.5], [16, -16]),
    springConfig
  );
  const rotateY = useSpring(
    useTransform(mouseX, [-0.5, 0.5], [-18, 18]),
    springConfig
  );
  const scale = useSpring(
    useTransform(hovered, [0, 1], [1, 1.06]),
    springConfig
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseEnter = () => {
    if (shouldReduceMotion) return;
    hovered.set(1);
  };

  const handleMouseLeave = () => {
    hovered.set(0);
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative flex-1 min-h-[220px] sm:min-h-[240px] rounded-2xl overflow-hidden bg-[#121216] [perspective:1100px] cursor-pointer"
    >
      <motion.img
        src="/assets/images/bvcardfront.png"
        alt="BlacVolta Visa Card"
        style={
          shouldReduceMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                scale,
                transformStyle: "preserve-3d",
              }
        }
        className="absolute inset-0 h-full w-full object-cover will-change-transform drop-shadow-[0_18px_36px_rgba(0,0,0,0.65)]"
      />
    </div>
  );
}

export default function AboutPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus("idle");
    setErrorMessage("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setStatus("success");
        setFormData({ name: "", email: "", subject: "", message: "" });
      } else {
        setStatus("error");
        setErrorMessage(
          data.error || "Something went wrong. Please try again."
        );
      }
    } catch {
      setStatus("error");
      setErrorMessage(
        "Failed to send message. Please check your network connection."
      );
    } finally {
      setLoading(false);
    }
  };

  const featuredTeam = bvteam.slice(0, 6);

  return (
    <div className="min-h-screen bg-transparent text-white selection:bg-white selection:text-black">
      <NavBar />

      <main className="mx-auto max-w-[1260px] px-4 sm:px-8 pt-28 sm:pt-32 pb-20 space-y-24 sm:space-y-32">
        {/* 1. Centered Hero Title + Entertainment Bento Grid (matching reference hero) */}
        <section className="relative z-10 space-y-12 sm:space-y-14">
          <HeroEntrance className="text-center max-w-3xl mx-auto space-y-4">
            <HeroItem variant="clipUp">
              <h1 className="text-4xl sm:text-6xl lg:text-[68px] font-bold tracking-tight text-white leading-[1.06]">
                Where culture meets
                <br />
                infrastructure
              </h1>
            </HeroItem>
            <HeroItem variant="rise">
              <p className="text-sm sm:text-base text-zinc-300 max-w-xl mx-auto leading-relaxed">
                Building the backbone of Africa&apos;s creative and lifestyle
                economy. Not just to document culture — but to organize it.
              </p>
            </HeroItem>
          </HeroEntrance>

          {/* 3-Column Bento Grid: Entertainment Photography + Bold Stat Cards */}
          <ScrollReveal variant="zoom">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
              {/* Left Tall Entertainment Portrait */}
              <div className="md:col-span-4 relative rounded-2xl overflow-hidden bg-[#121216] min-h-[280px] sm:min-h-[340px] md:min-h-[400px]">
                <img
                  src="/assets/images/bv-social/bvsocial.jpg"
                  alt="Live Afrobeats festival crowd and concert energy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent h-full w-full z-10" />
                <img 
                  src="/assets/images/bv-social/bv-social-logo.png"
                  className="absolute w-full h-full z-20 top-[50%] left-[50%] -translate-y-1/2 -translate-x-1/2"
                />
              </div>

              {/* Center Column: High-Contrast Stat Card + Wide Nightlife Lounge Image */}
              <div className="md:col-span-5 flex flex-col gap-4">
                <div className="rounded-2xl bg-white text-[#0b0b0e] p-6 sm:p-7 flex flex-col justify-between min-h-[148px]">
                  <p className="text-4xl sm:text-5xl font-bold tracking-tight tabular-nums">
                    $2T+
                  </p>
                  <p className="text-sm font-medium text-zinc-700">
                    Global creative economy — and Africa&apos;s next growth
                    engine
                  </p>
                </div>

                <TiltBvCard />
              </div>

              {/* Right Column: Live Entertainment Celebration + Dark Stat Card */}
              <div className="md:col-span-3 flex flex-col gap-4">
                <div className="relative rounded-2xl overflow-hidden bg-[#121216] flex-1 min-h-[220px] sm:min-h-[240px]">
                  <img
                    src="/assets/images/bv-tickets/party.jpg"
                    alt="BlacVolta festival guest enjoying live music experience"
                    className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 hover:scale-[1.03]"
                  />
                </div>

                <div className="rounded-2xl bg-[#131318] text-white p-6 sm:p-7 flex flex-col justify-between min-h-[148px]">
                  <p className="text-4xl sm:text-5xl font-bold tracking-tight tabular-nums">
                    100+
                  </p>
                  <p className="text-sm text-zinc-300">
                    Curated venues, events &amp; hospitality partners
                  </p>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </section>

        {/* Opening Quote */}
        <ScrollReveal
          variant="fadeOnly"
          className="max-w-3xl mx-auto text-center px-2"
        >
          <div
            aria-hidden="true"
            className="mx-auto mb-6 h-12 w-px bg-white/25"
          />
          <blockquote className="text-lg sm:text-2xl font-normal italic leading-relaxed text-zinc-200">
            &ldquo;Across Africa, a quiet revolution is underway. From Accra to
            Lagos, Nairobi to Johannesburg, a new economy is rising — driven by
            culture, creativity, and connection.&rdquo;
          </blockquote>
        </ScrollReveal>

        {/* The Challenge */}
        <section>
          <ScrollReveal
            variant="rise"
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start"
          >
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#15151A] px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-300">
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
                <span>The Challenge</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white leading-[1.12]">
                Africa&apos;s creative ecosystem remains under-structured and
                under-capitalized.
              </h2>
            </div>

            <div className="lg:col-span-7 space-y-5 text-sm sm:text-[15px] leading-relaxed text-zinc-300 lg:pt-10">
              <p>
                Creators operate in fragmented markets. Brands struggle to
                engage culture authentically. Businesses lack unified digital
                infrastructure.
              </p>
              <p>
                BlacVolta was founded at this inflection point — not just to
                document culture, but to{" "}
                <span className="text-white font-medium">organize it</span>. Not
                just to amplify creativity, but to{" "}
                <span className="text-white font-medium">monetize it</span>. Not
                just to inspire communities, but to{" "}
                <span className="text-white font-medium">
                  turn them into economies
                </span>
                .
              </p>
            </div>
          </ScrollReveal>
        </section>

        {/* 2. Two-Column Editorial Narrative + 4-Stat Strip */}
        <section className="space-y-16">
          <ScrollReveal
            variant="rise"
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start"
          >
            <div className="lg:col-span-5">
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white leading-[1.12]">
                Organizing Africa&apos;s
                <br />
                creative ecosystem
              </h2>
            </div>

            <div className="lg:col-span-7 space-y-5 text-sm sm:text-[15px] leading-relaxed text-zinc-300">
              <p>
                Across Africa, a quiet revolution is underway. From Accra to
                Lagos, Nairobi to Johannesburg, a new economy is rising — driven
                by culture, creativity, and connection. Yet creators operate in
                fragmented markets while businesses lack unified digital
                infrastructure.
              </p>
              <p>
                BlacVolta was founded at this inflection point — not just to
                document culture, but to organize it; not just to amplify
                creativity, but to monetize it and turn thriving communities
                into enduring economies.
              </p>
            </div>
          </ScrollReveal>

          {/* Horizontal 4-Metric Row (no card borders, clean vertical hairlines on desktop) */}
          <StaggerGroup
            staggerDelay={0.07}
            className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0 lg:divide-x lg:divide-white/10 pt-4"
          >
            {STATS.map((stat, idx) => (
              <StaggerItem key={stat.label} variant="rise">
                <div
                  className={`${
                    idx === 0 ? "lg:pr-8" : "lg:px-8"
                  } space-y-1.5`}
                >
                  <p className="text-3xl sm:text-4xl font-semibold tracking-tight text-white tabular-nums">
                    {stat.value}
                  </p>
                  <p className="text-xs sm:text-sm text-zinc-300">
                    {stat.label}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </section>

        {/* 3. Our Core Values (Centered title + 4 clean icon items) */}
        <section className="space-y-12">
          <ScrollReveal
            variant="clipUp"
            className="text-center max-w-xl mx-auto space-y-3"
          >
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
               The Three Timeless Pillars 
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Our approach transforms the inherent energy of African culture
              into a sustainable, structured economic powerhouse.
            </p>
          </ScrollReveal>

          <StaggerGroup
            staggerDelay={0.07}
            className="grid grid-cols-[repeat(auto-fit,minmax(350px,1fr))] gap-5"
          >
            {CORE_VALUES.map((item) => {
              const Icon = item.icon;
              return (
                <StaggerItem key={item.title} variant="rise">
                  <div className="h-full rounded-2xl bg-[#111115] hover:bg-[#17171D] p-6 transition-colors duration-200 flex flex-col gap-4">
                    <div className="flex items-center gap-3">
                      <span className="h-9 w-9 rounded-xl bg-white/[0.08] text-white flex items-center justify-center shrink-0">
                        <Icon className="h-4 w-4" />
                      </span>
                      <h3 className="text-base font-semibold text-white">
                        {item.title}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed text-zinc-300">
                      {item.description}
                    </p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </section>

        {/* The Opportunity */}
        <section>
          <ScrollReveal
            variant="rise"
            className="rounded-2xl bg-[#111115] p-7 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start"
          >
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#191920] px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-300">
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
                <span>The Opportunity</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-white leading-[1.15]">
                The global creative economy exceeds $2 trillion in value, yet
                Africa&apos;s share remains disproportionately small.
              </h2>
            </div>

            <div className="lg:col-span-7 space-y-4 text-sm sm:text-[15px] leading-relaxed text-zinc-300 lg:pt-10">
              <p>
                With a rapidly growing youth population, accelerating digital
                payments infrastructure, and expanding urban centers, the
                continent stands at the edge of exponential scale.
              </p>
              <p>
                The next decade will belong to institutions capable of unifying
                culture with commerce.
              </p>
              <p className="text-white font-semibold pt-1">
                BlacVolta is building that institution.
              </p>
            </div>
          </ScrollReveal>
        </section>

        {/* 4. Backed by the Best (Partner Marquee) */}
        <section className="space-y-4">
          <ScrollReveal
            variant="clipUp"
            className="text-center max-w-xl mx-auto space-y-3"
          >
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
              Backed by the best
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Working alongside leading brands across entertainment,
              hospitality, lifestyle, media, and global cultural platforms.
            </p>
          </ScrollReveal>
          <Partners type={PartnerType.BV_HOME} hideHeading />
        </section>

        {/* Our Work */}
        <section>
          <ScrollReveal
            variant="rise"
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start"
          >
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#15151A] px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-300">
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
                <span>Our Work</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white leading-[1.12]">
                Amplifying culture&apos;s most defining moments.
              </h2>
            </div>

            <div className="lg:col-span-7 space-y-5 text-sm sm:text-[15px] leading-relaxed text-zinc-300 lg:pt-10">
              <p>
                BlacVolta has documented and amplified some of culture&apos;s most
                defining moments — including coverage of the Grammys and major
                global platforms such as AfroFuture.
              </p>
              <p>
                We work with leading brands and organizations across corporate,
                hospitality, entertainment, lifestyle, and real estate sectors —
                bridging global platforms with African creativity.
              </p>
            </div>
          </ScrollReveal>
        </section>

        {/* 5. A Word from the Founder (Left letter + Right rounded portrait) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <ScrollReveal variant="slideLeft" className="lg:col-span-6 space-y-6">
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
              A Word from the Founder
            </h2>
            <div className="space-y-4 text-sm sm:text-[15px] leading-relaxed text-zinc-300">
              <p>
                BlacVolta was founded with a clear conviction: Africa&apos;s
                creative energy deserves world-class commercial and digital
                infrastructure — not just fleeting moments of attention.
              </p>
              <p>
                With over 15 years of experience across multinational oil and
                gas, financial services, and corporate leadership environments,
                our foundation anchors cultural instinct in structured
                enterprise systems and organizational discipline.
              </p>
              <p>
                Together with creators, venues, and global partners, we are
                building an enduring institution unifying culture with
                commerce.
              </p>
            </div>
            <div className="pt-2">
              <p className="text-base font-semibold text-white">Joseph Adjei</p>
              <p className="text-xs text-zinc-300">
                Creative Director &amp; Founder
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal
            variant="slideRight"
            delay={0.1}
            className="lg:col-span-6"
          >
            <div className="relative rounded-2xl overflow-hidden bg-[#121216] aspect-[4/3] sm:aspect-[5/4] max-w-lg lg:ml-auto">
              <img
                src="/assets/images/bvteam/joey.jpeg"
                alt="Joseph Adjei, Creative Director and Founder of BlacVolta"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </ScrollReveal>
        </section>

        {/* 6. Meet the Team (Horizontal Portrait Cards from bvteam) */}
        <section className="space-y-12">
          <ScrollReveal
            variant="clipUp"
            className="text-center max-w-xl mx-auto space-y-3"
          >
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
              Meet the team
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              The operators, storytellers, designers, and builders driving
              BlacVolta forward.
            </p>
          </ScrollReveal>

          <StaggerGroup
            staggerDelay={0.06}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
          >
            {featuredTeam.map((member) => (
              <StaggerItem key={`${member.id}-${member.name}`} variant="rise">
                <div className="group space-y-3">
                  <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-[#121216]">
                    <img
                      src={member.image}
                      alt={member.name}
                      className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                        member.adjust ? "object-top" : "object-center"
                      }`}
                    />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white leading-snug">
                      {member.name}
                    </h3>
                    <p className="text-xs text-zinc-300 mt-0.5 line-clamp-2">
                      {member.role}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>

          <div className="flex justify-center">
            <Link
              href="/team"
              className="inline-flex items-center gap-2 rounded-full bg-[#15151A] hover:bg-[#1E1E26] px-5 py-2.5 text-xs font-medium text-white transition-colors"
            >
              <span>Explore the full team</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>

        {/* 7. Unified Ecosystem Showcase Cards (3x2 clean masonry grid like reference Testimonials section) */}
        <section className="space-y-12">
          <ScrollReveal
            variant="clipUp"
            className="text-center max-w-xl mx-auto space-y-3"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-[#15151A] px-3.5 py-1 text-[11px] font-medium text-zinc-300">
              {/* <Sparkles className="h-3 w-3 text-white" /> */}
              <span>Our Ecosystem</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
              A vertically integrated
              <br />
              creative engine
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Four connected verticals plus global cultural activations powering
              Africa&apos;s lifestyle economy.
            </p>
          </ScrollReveal>

          <StaggerGroup
            staggerDelay={0.06}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {ECOSYSTEM_VERTICALS.map((item) => {
              const Icon = item.icon;
              return (
                <StaggerItem key={item.title} variant="rise">
                  <article className="h-full rounded-2xl bg-[#111115] hover:bg-[#17171D] p-7 flex flex-col justify-between gap-8 transition-colors duration-200">
                    <p className="text-sm leading-relaxed text-zinc-300">
                      {item.description}
                    </p>
                    <div className="flex items-center gap-3.5">
                      <span className="h-10 w-10 rounded-xl bg-white/[0.08] text-white flex items-center justify-center shrink-0">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <h3 className="text-sm font-semibold text-white">
                          {item.title}
                        </h3>
                        <p className="text-xs text-zinc-300">{item.tag}</p>
                      </div>
                    </div>
                  </article>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </section>

        {/* 8. Join the Renaissance (To Creators / Brands / Cities / Investors) */}
        <section className="space-y-12">
          <ScrollReveal
            variant="zoom"
            className="text-center max-w-2xl mx-auto space-y-5"
          >
            <div className="inline-flex items-center gap-2.5 rounded-full bg-[#15151A] px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.22em] text-zinc-300">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
              <span>Join the Renaissance</span>
            </div>
            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-white leading-[1.08]">
              The creative renaissance{" "}
              <span className="text-zinc-300 italic font-normal block sm:inline">
                is here.
              </span>
            </h2>
          </ScrollReveal>

          <StaggerGroup
            staggerDelay={0.07}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {RENAISSANCE_AUDIENCES.map((item) => {
              const Icon = item.icon;
              return (
                <StaggerItem key={item.label} variant="rise">
                  <div className="h-full rounded-2xl bg-[#111115] hover:bg-[#17171D] p-6 sm:p-7 flex flex-col justify-between gap-6 transition-colors duration-200">
                    <span className="h-10 w-10 rounded-xl bg-white/[0.08] text-white flex items-center justify-center shrink-0">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        {item.label}
                      </h3>
                      <p className="mt-2 text-xs sm:text-sm leading-relaxed text-zinc-300">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGroup>

          <ScrollReveal variant="fadeOnly" className="text-center">
            <p className="text-sm text-zinc-300">
              BlacVolta is building the engine behind it.
            </p>
          </ScrollReveal>
        </section>

        {/* 9. Clean Borderless Dark Contact Section */}
        <section id="contact" className="pt-4">
          <ScrollReveal variant="clipUp" className="mb-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#15151A] px-3.5 py-1 text-[11px] font-medium text-zinc-300 mb-4">
              <Mail className="h-3 w-3 text-white" />
              <span>Get In Touch</span>
            </span>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
              Contact Us
            </h2>
            <p className="mt-2.5 text-sm text-zinc-300">
              Reach out for brand partnerships, bookings, or ecosystem
              collaborations.
            </p>
            </ScrollReveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Contact Details + Map */}
            <ScrollReveal
              variant="slideLeft"
              className="lg:col-span-5 space-y-5"
            >
              <div className="rounded-2xl bg-[#111115] p-7 space-y-5">
                <h3 className="text-base font-semibold text-white">
                  Contact Information
                </h3>

                <div className="space-y-4">
                  <div className="flex items-center gap-3.5">
                    <div className="h-10 w-10 rounded-xl bg-white/[0.08] flex items-center justify-center shrink-0">
                      <Mail className="text-white w-4 h-4" />
                    </div>
                    <a
                      href="mailto:blacvolta@gmail.com"
                      className="text-zinc-200 hover:text-white transition-colors text-sm sm:text-base font-medium"
                    >
                      blacvolta@gmail.com
                    </a>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <div className="h-10 w-10 rounded-xl bg-white/[0.08] flex items-center justify-center shrink-0">
                      <Phone className="text-white w-4 h-4" />
                    </div>
                    <a
                      href="tel:+233540973552"
                      className="text-zinc-200 hover:text-white transition-colors text-sm sm:text-base font-medium font-sans"
                    >
                      +233 (0) 54 097 3552
                    </a>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <div className="h-10 w-10 rounded-xl bg-white/[0.08] flex items-center justify-center shrink-0">
                      <MapPin className="text-white w-4 h-4" />
                    </div>
                    <p className="text-zinc-200 text-sm sm:text-base">
                      Accra, Ghana
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-[#111115] p-2 overflow-hidden h-[260px]">
                <InteractiveMap />
              </div>

              <div className="rounded-2xl bg-[#111115] p-6">
                <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed">
                  Our team typically responds within 24–48 business hours. For
                  urgent booking requests, please state URGENT in the subject
                  line.
                </p>
              </div>
            </ScrollReveal>

            {/* Contact Form */}
            <ScrollReveal
              variant="slideRight"
              delay={0.08}
              className="lg:col-span-7"
            >
              <form
                onSubmit={handleSubmit}
                className="rounded-2xl bg-[#111115] p-7 sm:p-9 space-y-5"
              >
                {status === "success" && (
                  <div className="flex items-start gap-3 bg-emerald-500/15 p-4 rounded-xl text-emerald-300 text-sm">
                    <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-white mb-0.5">
                        Message Sent!
                      </h4>
                      <p>
                        Thank you for reaching out. We have received your
                        message and will get back to you shortly.
                      </p>
                    </div>
                  </div>
                )}

                {status === "error" && (
                  <div className="flex items-start gap-3 bg-rose-500/15 p-4 rounded-xl text-rose-300 text-sm">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-white mb-0.5">
                        Submission Failed
                      </h4>
                      <p>{errorMessage}</p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label
                      htmlFor="name"
                      className="text-xs font-semibold uppercase tracking-wider text-zinc-300 block"
                    >
                      Full Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full px-4 py-3.5 rounded-xl bg-[#191920] text-white placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-white/35 transition-shadow text-base sm:text-sm font-sans"
                      placeholder="John Doe"
                    />
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="email"
                      className="text-xs font-semibold uppercase tracking-wider text-zinc-300 block"
                    >
                      Email Address
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-4 py-3.5 rounded-xl bg-[#191920] text-white placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-white/35 transition-shadow text-base sm:text-sm font-sans"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="subject"
                    className="text-xs font-semibold uppercase tracking-wider text-zinc-300 block"
                  >
                    Subject
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    required
                    value={formData.subject}
                    onChange={handleChange}
                    className="w-full px-4 py-3.5 rounded-xl bg-[#191920] text-white placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-white/35 transition-shadow text-base sm:text-sm font-sans"
                    placeholder="Partnership Proposal"
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="message"
                    className="text-xs font-semibold uppercase tracking-wider text-zinc-300 block"
                  >
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={5}
                    value={formData.message}
                    onChange={handleChange}
                    className="w-full px-4 py-3.5 rounded-xl bg-[#191920] text-white placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-white/35 transition-shadow text-base sm:text-sm font-sans resize-none"
                    placeholder="Write your message here..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-white hover:bg-zinc-200 text-black font-semibold py-3.5 px-6 rounded-xl transition-colors duration-200 active:scale-[0.99] flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Send Message
                    </>
                  )}
                </button>
              </form>
            </ScrollReveal>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
