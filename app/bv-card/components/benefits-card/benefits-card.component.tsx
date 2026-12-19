"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import {
  Medal,
  Wallet2,
  ChartLine,
  CreditCard,
  Star,
  Check,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { POWER_EASE, ScrollReveal } from "@/app/components/motion/scroll-reveal";

interface SavingsCard {
  number: string;
  icon: React.ReactNode;
  title: string;
  headline: string;
  description: string;
  perks: string[];
}

const cards: SavingsCard[] = [
  {
    number: "01.",
    icon: <Wallet2 className="h-5 w-5" />,
    title: "Save Money",
    headline: "Save Money Every Outing",
    description:
      "Enjoy built-in member discounts every time you dine out, book staycations, or buy tickets across Accra.",
    perks: [
      "Discounts at top restaurants",
      "Savings at bars & lounges",
      "Hotel & staycation offers",
      "Reduced event ticket prices",
    ],
  },
  {
    number: "02.",
    icon: <Star className="h-5 w-5" />,
    title: "VIP Access",
    headline: "VIP Access Everywhere",
    description:
      "Move through Accra's nightlife, concerts, and hospitality venues with priority entry, reserved tables, and guestlist access.",
    perks: [
      "Skip selected queues",
      "Priority reservations",
      "Exclusive guest lists",
      "Early event access",
    ],
  },
  {
    number: "03.",
    icon: <Medal className="h-5 w-5" />,
    title: "Exclusive Rewards",
    headline: "Exclusive Member Rewards",
    description:
      "Unlock curated monthly partner drops, birthday treats, and surprise invitations reserved strictly for cardholders.",
    perks: [
      "Monthly partner offers",
      "Birthday rewards",
      "Surprise member perks",
      "Limited-time experiences",
    ],
  },
  {
    number: "04.",
    icon: <ChartLine className="h-5 w-5" />,
    title: "Always Getting Better",
    headline: "Always Getting Better",
    description:
      "Your card value compounds each month as new restaurants, hotels, wellness spaces, and experiences join the network.",
    perks: [
      "New partner venues every month",
      "Fresh discounts and experiences",
      "Exclusive seasonal campaigns",
      "Expanding across Ghana and Africa",
    ],
  },
  {
    number: "05.",
    icon: <CreditCard className="h-5 w-5" />,
    title: "One Card, One Lifestyle",
    headline: "One Card, One Lifestyle",
    description:
      "Powered by Visa for seamless everyday payments worldwide, paired with BlacVolta's cultural ecosystem on mobile.",
    perks: [
      "Pay anywhere Visa is accepted",
      "Access premium venues",
      "Discover events through the app",
      "Built for creators & diaspora",
    ],
  },
];

const CARD_REVEAL_INTERVAL_S = 0.28;
const AUTO_ADVANCE_DURATION_MS = 4500;

const pillarEntranceVariants = {
  hidden: {
    opacity: 0,
    y: 28,
    scale: 0.96,
  },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.55,
      delay: index * CARD_REVEAL_INTERVAL_S,
      ease: POWER_EASE,
    },
  }),
};

function ArchitecturalWaveArtwork({ idPrefix }: { idPrefix: string }) {
  const gradId = `bv-wave-${idPrefix}`;
  return (
    <div className="relative h-36 sm:h-40 w-full overflow-hidden rounded-t-[20px] bg-gradient-to-br from-[#1d1912] via-[#17161a] to-[#0f0f13]">
      <svg
        viewBox="0 0 420 180"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E6C275" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#C89B4B" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#E6C275" stopOpacity="0.06" />
          </linearGradient>
        </defs>
        {Array.from({ length: 22 }, (_, i) => {
          const offset = i * 8;
          return (
            <path
              key={i}
              d={`M -30 ${15 + offset * 0.45} C 110 ${155 - offset * 0.7}, 240 ${-15 + offset * 0.8}, 450 ${65 + offset * 0.35}`}
              fill="none"
              stroke={`url(#${gradId})`}
              strokeWidth={i % 3 === 0 ? "1.35" : "0.75"}
              opacity={0.18 + (i / 22) * 0.65}
            />
          );
        })}
      </svg>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#16161B] to-transparent"
      />
    </div>
  );
}

export function SavingsCards() {
  const [activeIndex, setActiveIndex] = useState<number>(1);
  const [isPaused, setIsPaused] = useState(false);
  const deckRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(deckRef, { amount: "some" });
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isInView || isPaused || shouldReduceMotion) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % cards.length);
    }, AUTO_ADVANCE_DURATION_MS);

    return () => window.clearInterval(timer);
  }, [isInView, isPaused, shouldReduceMotion] );

  return (
    <section className="relative w-full overflow-hidden py-14 md:py-24 px-5 sm:px-8 lg:px-14">
      <div ref={deckRef} className="relative z-10 mx-auto max-w-[1320px]">
        {/* Header Split Row matching Reference Image 1 */}
        <div className="mb-12 lg:mb-16 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <ScrollReveal variant="slideLeft" className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#151519] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-blacvolta-gold shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
              {/* <Sparkles className="h-3.5 w-3.5 text-blacvolta-gold" /> */}
              <span>Your Benefits</span>
            </div>
            <h2 className="mt-5 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.08]">
              We&apos;ve elevated
              <br />
              <span className="text-blacvolta-gold">Your Lifestyle.</span>
            </h2>
          </ScrollReveal>

          <ScrollReveal
            variant="slideRight"
            delay={0.08}
            className="max-w-sm flex flex-col items-start gap-5"
          >
            <p className="text-sm sm:text-[15px] leading-relaxed text-zinc-400">
              BlacVolta brings clarity, access, and instant perks — uniting dining,
              nightlife, VIP entry, and Visa payments into one card.
            </p>
            <Link
              href="/download"
              className="inline-flex items-center gap-2.5 rounded-full bg-white hover:bg-blacvolta-gold px-6 py-3 text-xs sm:text-sm font-semibold text-neutral-950 shadow-[0_12px_30px_rgba(0,0,0,0.45)] transition-colors duration-200"
            >
              <span>Explore Card Perks</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </ScrollReveal>
        </div>

        {/* Desktop Expanding Feature Pillar Deck — sequential reveal + 60fps+ GPU auto-cycle */}
        <motion.div
          initial={shouldReduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: "some" }}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="hidden lg:flex items-center gap-4 min-h-[450px]"
        >
          {cards.map((card, idx) => {
            const isActive = idx === activeIndex;
            return (
              <motion.div
                key={card.number}
                custom={idx}
                variants={shouldReduceMotion ? undefined : pillarEntranceVariants}
                className={`min-w-0 transform-gpu will-change-[transform,opacity] transition-[flex-grow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isActive ? "flex-[2.25]" : "flex-1"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-expanded={isActive}
                  className={`group relative w-full text-left rounded-[22px] overflow-hidden focus:outline-none transition-[background-color,height] duration-300 ease-out ${
                    isActive
                      ? "bg-[#16161B] h-[450px] shadow-[0_28px_70px_rgba(0,0,0,0.78),0_0_0_1px_rgba(224,184,127,0.18)]"
                      : "bg-[#111115] hover:bg-[#15151A] h-[365px] shadow-[0_16px_40px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.06)]"
                  }`}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {isActive ? (
                      <motion.div
                        key={`expanded-${card.number}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.28, ease: POWER_EASE }}
                        className="relative flex h-full flex-col justify-between will-change-[transform,opacity]"
                      >
                        <ArchitecturalWaveArtwork idPrefix={`card-${idx}`} />

                        <div className="p-7 pt-3 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.06] text-blacvolta-gold mb-4">
                              {card.icon}
                            </div>
                            <h3 className="text-2xl font-bold tracking-tight text-white leading-snug">
                              {card.headline}
                            </h3>
                            <p className="mt-3 text-xs sm:text-[13px] leading-relaxed text-zinc-400">
                              {card.description}
                            </p>
                          </div>

                          <ul className="mt-5 grid grid-cols-2 gap-x-3 gap-y-2 pt-4 border-t border-white/[0.07]">
                            {card.perks.map((perk) => (
                              <li
                                key={perk}
                                className="flex items-start gap-2 text-xs text-zinc-300"
                              >
                                <Check className="h-3.5 w-3.5 text-blacvolta-gold shrink-0 mt-0.5" />
                                <span className="leading-snug">{perk}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Pure GPU scaleX progress indicator for timed card advancement */}
                        {!isPaused && !shouldReduceMotion && (
                          <motion.div
                            key={`progress-${activeIndex}`}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{
                              duration: AUTO_ADVANCE_DURATION_MS / 1000,
                              ease: "linear",
                            }}
                            aria-hidden="true"
                            className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-blacvolta-gold/75 will-change-transform"
                          />
                        )}
                      </motion.div>
                    ) : (
                      <motion.div
                        key={`collapsed-${card.number}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="flex h-full flex-col justify-between p-6 will-change-opacity"
                      >
                        <span className="text-4xl font-semibold tracking-tight text-white/15 group-hover:text-blacvolta-gold/45 transition-colors duration-200 tabular-nums">
                          {card.number}
                        </span>

                        <div className="space-y-3">
                          <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.06] text-blacvolta-gold group-hover:bg-blacvolta-gold group-hover:text-black transition-colors duration-200">
                            {card.icon}
                          </div>
                          <h3 className="text-[17px] font-semibold leading-snug text-white">
                            {card.title}
                          </h3>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </button>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Mobile & Tablet Sequential Reveal + Interactive Stack */}
        <motion.div
          initial={shouldReduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: "some" }}
          onTouchStart={() => setIsPaused(true)}
          className="grid grid-cols-1 sm:grid-cols-2 lg:hidden gap-4"
        >
          {cards.map((card, idx) => {
            const isActive = idx === activeIndex;
            return (
              <motion.div
                key={card.number}
                custom={idx}
                variants={shouldReduceMotion ? undefined : pillarEntranceVariants}
                className={`transform-gpu will-change-[transform,opacity] ${
                  isActive ? "sm:col-span-2" : ""
                }`}
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setIsPaused(true);
                    setActiveIndex(idx);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setIsPaused(true);
                      setActiveIndex(idx);
                    }
                  }}
                  aria-expanded={isActive}
                  className={`w-full text-left rounded-[20px] overflow-hidden cursor-pointer transition-colors duration-200 ${
                    isActive
                      ? "bg-[#16161B] shadow-[0_20px_50px_rgba(0,0,0,0.75),0_0_0_1px_rgba(224,184,127,0.2)]"
                      : "bg-[#111115] shadow-[0_12px_30px_rgba(0,0,0,0.45),0_0_0_1px_rgba(255,255,255,0.06)]"
                  }`}
                >
                  {isActive && <ArchitecturalWaveArtwork idPrefix={`mob-${idx}`} />}
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06] text-blacvolta-gold shrink-0">
                          {card.icon}
                        </div>
                        <div>
                          <span className="text-[11px] font-semibold tracking-wider text-blacvolta-gold">
                            {card.number}
                          </span>
                          <h3 className="text-lg font-bold text-white leading-tight">
                            {isActive ? card.headline : card.title}
                          </h3>
                        </div>
                      </div>
                    </div>

                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.25, ease: POWER_EASE }}
                          className="will-change-[transform,opacity]"
                        >
                          <p className="mt-4 text-sm leading-relaxed text-zinc-400">
                            {card.description}
                          </p>
                          <ul className="mt-4 space-y-2 pt-4 border-t border-white/[0.08]">
                            {card.perks.map((perk) => (
                              <li
                                key={perk}
                                className="flex items-start gap-2.5 text-sm text-zinc-300"
                              >
                                <Check className="h-4 w-4 text-blacvolta-gold shrink-0 mt-0.5" />
                                <span>{perk}</span>
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
