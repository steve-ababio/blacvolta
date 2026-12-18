'use client';

import { Button } from "@/app/components/ui/button";
import { ScrollParallax, ScrollReveal } from "@/app/components/motion/scroll-reveal";
import { ArrowRight, Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

export default function SavingsCalculator() {
  const [dinners, setDinners] = useState(2);
  const [cocktails, setCocktails] = useState(2);
  const [tickets, setTickets] = useState(2);
  const [showAnnual, setShowAnnual] = useState(false);

  const estimate = useMemo(() => {
    const dinnerSavings = dinners * 40;
    const cocktailSavings = cocktails * 30;
    const ticketSavings = tickets * 60;
    const monthly = dinnerSavings + cocktailSavings + ticketSavings;
    const annual = monthly * 12;
    const cardCost = 1000;
    const paybackMonths = monthly > 0 ? (cardCost / monthly).toFixed(1) : "0.0";
    return {
      dinnerSavings,
      cocktailSavings,
      ticketSavings,
      monthly,
      annual,
      cardCost,
      paybackMonths,
    };
  }, [dinners, cocktails, tickets]);

  const money = (value: number) =>
    new Intl.NumberFormat("en-GH", {
      style: "currency",
      currency: "GHS",
      maximumFractionDigits: 0,
    }).format(value);

  return (
    <section className="relative z-10 bg-[#0c0905] text-background overflow-hidden">
      <div className="grid lg:grid-cols-2">
        <ScrollReveal
          variant="slideLeft"
          className="relative min-h-[420px] lg:min-h-[740px] overflow-hidden"
        >
          <div className="size-full">
            <div className="absolute inset-0 bg-gradient-to-r from-[#0c0905]/90 via-[#0c0905]/65 to-[#0c0905]/10" />
            <ScrollParallax
              offset={35}
              scaleRange={[1.08, 1]}
              className="absolute inset-0 size-full"
            >
              <img
                src="/assets/images/bv-tickets/ticket.jfif"
                alt="Friends enjoying lifestyle dining and events with BlacVolta"
                className="size-full object-cover"
              />
            </ScrollParallax>
            <div className="absolute inset-0 bg-gradient-to-t from-[#0c0905]/75 via-[#0c0905]/15 to-transparent" />
            <ScrollReveal variant="clipUp" delay={0.2}>
              <p className="absolute bottom-8 left-8 max-w-xs font-display text-3xl text-white font-semibold uppercase leading-tight z-10">
                More experiences. Less spent.
              </p>
            </ScrollReveal>
          </div>
        </ScrollReveal>

        <ScrollReveal
          variant="slideRight"
          delay={0.1}
          className="flex items-center px-5 py-16 md:px-14 lg:py-20"
        >
          <div className="w-full max-w-xl">
            <p className="mb-5 text-lg font-bold text-white uppercase tracking-[0.24em]">
              Interactive savings estimator
            </p>
            <h2 className="font-display text-5xl font-semibold uppercase text-white leading-[0.95] tracking-normal md:text-6xl">
              Know what
              <br />
              you&apos;ll save.
            </h2>
            <p className="mt-4 text-sm text-zinc-400">
              See exact monthly savings and card payback before you order your BV Card.
            </p>

            <div className="mt-10 border-y border-[#f8f5ee]/20 py-7">
              <label
                htmlFor="bv-card-dinners"
                className="flex items-end justify-between text-white text-xs font-semibold uppercase tracking-[0.16em]"
              >
                <span>Dinner &amp; dining (GHS 40 / trip)</span>
                <span className="font-display text-3xl text-white">
                  {dinners}x
                </span>
              </label>
              <input
                id="bv-card-dinners"
                type="range"
                min="0"
                max="10"
                step="1"
                value={dinners}
                onChange={(e) => setDinners(Number(e.target.value))}
                className="mt-5 w-full accent-white cursor-pointer"
              />

              <div className="mt-8 flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold uppercase text-white tracking-[0.16em] block">
                    Cocktails &amp; lounges
                  </span>
                  <span className="text-xs text-zinc-400 mt-0.5 block">
                    Save avg. GHS 30 per outing
                  </span>
                </div>
                <div className="flex items-center border border-[#f8f5ee]/50 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Decrease cocktail outings"
                    onClick={() => setCocktails(Math.max(0, cocktails - 1))}
                  >
                    <Minus size={15} className="text-white" />
                  </Button>
                  <span className="w-16 text-center text-white font-display text-xl">
                    {cocktails}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Increase cocktail outings"
                    onClick={() => setCocktails(Math.min(15, cocktails + 1))}
                  >
                    <Plus size={15} className="text-white" />
                  </Button>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold uppercase text-white tracking-[0.16em] block">
                    Event tickets
                  </span>
                  <span className="text-xs text-zinc-400 mt-0.5 block">
                    Save avg. GHS 60 per ticket
                  </span>
                </div>
                <div className="flex items-center border border-[#f8f5ee]/50 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Decrease event tickets"
                    onClick={() => setTickets(Math.max(0, tickets - 1))}
                  >
                    <Minus size={15} className="text-white" />
                  </Button>
                  <span className="w-16 text-center text-white font-display text-xl">
                    {tickets}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Increase event tickets"
                    onClick={() => setTickets(Math.min(8, tickets + 1))}
                  >
                    <Plus size={15} className="text-white" />
                  </Button>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-white font-semibold uppercase tracking-[0.16em]">
                    Annual projection
                  </p>
                  <p className="mt-1 text-xs text-zinc-300">
                    Switch between monthly and yearly totals
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-label="Toggle annual projection"
                  aria-checked={showAnnual}
                  onClick={() => setShowAnnual(!showAnnual)}
                  className={`relative h-7 w-12 rounded-full border transition-colors duration-200 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c0905] ${
                    showAnnual
                      ? "border-white bg-white"
                      : "border-[#f8f5ee]/60 bg-transparent hover:border-[#f8f5ee]"
                  }`}
                >
                  <span
                    className={`pointer-events-none absolute left-[3px] top-[3px] size-5 rounded-full transition-all duration-200 ${
                      showAnnual
                        ? "translate-x-5 bg-[#0c0905]"
                        : "translate-x-0 bg-white"
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 divide-x divide-[#f8f5ee]/20 border-b border-[#f8f5ee]/20">
              <div className="py-6 pr-4">
                <p className="text-[10px] uppercase tracking-[0.16em] text-zinc-400 font-bold">
                  Card payback ({money(estimate.cardCost)})
                </p>
                <p className="mt-2 font-display font-bold text-2xl text-white">
                  {estimate.monthly > 0
                    ? `${estimate.paybackMonths} mos`
                    : "—"}
                </p>
              </div>
              <div className="py-6 pl-5">
                <p className="text-[10px] uppercase tracking-[0.16em] text-zinc-400 font-bold">
                  {showAnnual ? "Yearly savings" : "Monthly savings"}
                </p>
                <p className="mt-2 font-display font-bold text-3xl text-white">
                  {money(showAnnual ? estimate.annual : estimate.monthly)}
                </p>
              </div>
            </div>

            <Button
              asChild
              size="lg"
              className="mt-8 bg-blacvolta-gold text-black rounded-none px-10 py-5 font-bold hover:bg-zinc-200"
            >
              <Link href="/download">
                Get your card <ArrowRight size={17} />
              </Link>
            </Button>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
