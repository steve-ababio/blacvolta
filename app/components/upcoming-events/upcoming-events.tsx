"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import useSWR from "swr";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";
import UpcomingEventCard, {
  EventsApiResponse,
  extractEvents,
} from "./upcoming-event-card";
import UpcomingEventsCalendarModal from "./upcoming-events-calendar-modal";
import { ScrollReveal } from "@/app/components/motion/scroll-reveal";

const UPCOMING_EVENTS_URL = "https://api.blacvolta.com/api/events/upcoming";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function UpcomingEvents() {
  const { data, error, isLoading } = useSWR<EventsApiResponse>(
    UPCOMING_EVENTS_URL,
    fetcher
  );
  const events = extractEvents(data);

  const trackRef = useRef<HTMLDivElement>(null);
  const isTouchingRef = useRef(false);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafNormalizeRef = useRef<number>(0);

  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const canLoop = events.length > 1;
  const copyCount = !canLoop ? 1 : events.length <= 3 ? 5 : 3;
  const midCopyIndex = Math.floor(copyCount / 2);

  // Open the full calendar modal when navigated back with ?calendar=open
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("calendar") === "open") {
      setIsCalendarOpen(true);
      params.delete("calendar");
      const nextSearch = params.toString();
      const nextUrl = `${window.location.pathname}${
        nextSearch ? `?${nextSearch}` : ""
      }${window.location.hash}`;
      window.history.replaceState(null, "", nextUrl);
    }
  }, []);

  const jumpSilently = useCallback((el: HTMLDivElement, nextLeft: number) => {
    el.style.scrollBehavior = "auto";
    el.style.scrollSnapType = "none";
    el.scrollLeft = nextLeft;
    if (rafNormalizeRef.current) {
      window.cancelAnimationFrame(rafNormalizeRef.current);
    }
    rafNormalizeRef.current = window.requestAnimationFrame(() => {
      rafNormalizeRef.current = 0;
      if (!trackRef.current) return;
      trackRef.current.style.scrollBehavior = "";
      trackRef.current.style.scrollSnapType = "";
    });
  }, []);

  // Position scroll track cleanly at the start of the middle copy on load/resize
  useEffect(() => {
    const container = trackRef.current;
    if (!container || !canLoop) return;

    const singleCopyWidth = container.scrollWidth / copyCount;
    if (singleCopyWidth <= 0) return;

    const padLeft = container.clientWidth < 640 ? 16 : 24;
    jumpSilently(container, midCopyIndex * singleCopyWidth - padLeft);
  }, [canLoop, copyCount, midCopyIndex, events.length, jumpSilently]);

  const normalizeLoopPosition = useCallback(() => {
    const container = trackRef.current;
    if (!container || !canLoop || isTouchingRef.current) return;

    const singleCopyWidth = container.scrollWidth / copyCount;
    if (singleCopyWidth <= 0) return;

    const maxScrollLeft = container.scrollWidth - container.clientWidth;
    if (maxScrollLeft <= singleCopyWidth) return;

    const lowerThreshold = (midCopyIndex - 0.55) * singleCopyWidth;
    const upperThreshold = (midCopyIndex + 0.85) * singleCopyWidth;

    if (
      container.scrollLeft <= lowerThreshold &&
      container.scrollLeft + singleCopyWidth <= maxScrollLeft
    ) {
      jumpSilently(container, container.scrollLeft + singleCopyWidth);
    } else if (container.scrollLeft >= upperThreshold) {
      jumpSilently(container, container.scrollLeft - singleCopyWidth);
    }
  }, [canLoop, copyCount, midCopyIndex, jumpSilently]);

  useEffect(() => {
    const container = trackRef.current;
    if (!container || !canLoop) return;

    const onScrollEnd = () => {
      if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
      normalizeLoopPosition();
    };

    const onScroll = () => {
      if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
      settleTimerRef.current = setTimeout(() => {
        normalizeLoopPosition();
      }, 140);
    };

    container.addEventListener("scroll", onScroll, { passive: true });
    container.addEventListener("scrollend", onScrollEnd, { passive: true });

    return () => {
      container.removeEventListener("scroll", onScroll);
      container.removeEventListener("scrollend", onScrollEnd);
      if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
      if (rafNormalizeRef.current) {
        window.cancelAnimationFrame(rafNormalizeRef.current);
      }
    };
  }, [canLoop, normalizeLoopPosition]);

  const scrollByCard = useCallback(
    (direction: -1 | 1) => {
      const container = trackRef.current;
      if (!container) return;

      if (canLoop) {
        const singleCopyWidth = container.scrollWidth / copyCount;
        const maxScrollLeft = container.scrollWidth - container.clientWidth;
        if (singleCopyWidth > 0 && maxScrollLeft > singleCopyWidth) {
          if (
            direction === 1 &&
            container.scrollLeft >= maxScrollLeft - 420
          ) {
            jumpSilently(container, container.scrollLeft - singleCopyWidth);
          } else if (direction === -1 && container.scrollLeft <= 420) {
            jumpSilently(container, container.scrollLeft + singleCopyWidth);
          }
        }
      }

      const cardStep = container.clientWidth < 640 ? 290 : 364;
      container.scrollBy({ left: direction * cardStep, behavior: "smooth" });
    },
    [canLoop, copyCount, jumpSilently]
  );

  // Auto-advance horizontal scroller seamlessly
  useEffect(() => {
    if (!isAutoPlaying || isHovered || isCalendarOpen || !canLoop) return;
    const interval = setInterval(() => {
      scrollByCard(1);
    }, 7500);
    return () => clearInterval(interval);
  }, [isAutoPlaying, isHovered, isCalendarOpen, canLoop, scrollByCard]);

  return (
    <section
      id="bv-calender"
      className="w-full bg-transparent py-12 md:py-16 overflow-hidden font-kamerik"
    >
      <ScrollReveal variant="clipUp" className="max-w-[1520px] mx-auto px-5 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="text-center sm:text-left">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blacvolta-gold mb-2">
            What&apos;s Happening
          </p>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
            <h2 className="font-kamerik font-bold text-[25px] md:text-[30px] text-white">
              UPCOMING EVENTS
            </h2>
            <button
              type="button"
              onClick={() => setIsCalendarOpen(true)}
              aria-label="Open events calendar"
              title="Open events calendar"
              className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-blacvolta-gold px-4 py-2 text-xs sm:text-sm font-semibold text-neutral-950 shadow-[0_10px_28px_rgba(0,0,0,0.45)] active:scale-[0.98] transition-all duration-200 shrink-0"
            >
              <CalendarDays className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Show Calendar</span>
            </button>
          </div>
        </div>

        {canLoop && (
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setIsAutoPlaying((prev) => !prev)}
              aria-label={isAutoPlaying ? "Pause auto-scroll" : "Play auto-scroll"}
              className="w-9 h-9 rounded-full border border-white/15 bg-white/[0.04] text-zinc-300 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors"
            >
              {isAutoPlaying ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              aria-label="Previous event"
              className="w-9 h-9 rounded-full border border-white/15 bg-white/[0.04] text-zinc-300 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              aria-label="Next event"
              className="w-9 h-9 rounded-full border border-white/15 bg-white/[0.04] text-zinc-300 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </ScrollReveal>

      {isLoading ? (
        <div className="max-w-[1520px] mx-auto">
          <div className="flex items-start gap-4 sm:gap-6 overflow-hidden px-4 sm:px-5 pb-6 pt-2">
            {[0, 1, 2, 3].map((skeleton) => (
              <div
                key={skeleton}
                className="shrink-0 w-[76vw] max-w-[310px] sm:w-[340px] sm:max-w-none h-[420px] sm:h-[460px] flex flex-col justify-between overflow-hidden rounded-[30px] bg-[#1a1a20] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.7)]"
              >
                <div className="flex justify-end animate-pulse">
                  <div className="h-9 w-9 rounded-full bg-white/[0.08]" />
                </div>
                <div className="mt-auto space-y-3 animate-pulse">
                  <div className="flex items-center justify-between gap-3">
                    <div className="h-5 w-3/5 rounded-lg bg-white/[0.08]" />
                    <div className="h-6 w-14 rounded-full bg-white/[0.08]" />
                  </div>
                  <div className="space-y-1.5">
                    <div className="h-3 w-full rounded bg-white/[0.06]" />
                    <div className="h-3 w-4/5 rounded bg-white/[0.06]" />
                  </div>
                  <div className="flex gap-2">
                    <div className="h-6 w-16 rounded-full bg-white/[0.08]" />
                    <div className="h-6 w-16 rounded-full bg-white/[0.08]" />
                    <div className="h-6 w-20 rounded-full bg-white/[0.08]" />
                  </div>
                  <div className="h-11 w-full rounded-full bg-white/[0.1]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="max-w-md mx-auto px-6 py-10 text-center text-sm text-zinc-400">
          Could not load upcoming events right now.
        </div>
      ) : events.length === 0 ? (
        <div className="max-w-md mx-auto px-6 py-10 text-center text-sm text-zinc-400">
          No upcoming events scheduled at the moment.
        </div>
      ) : (
        <ScrollReveal variant="rise" delay={0.12} className="max-w-[1520px] mx-auto">
          <div
            className="relative w-full md:[mask-image:linear-gradient(to_right,transparent_0%,black_4%,black_96%,transparent_100%)]"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onTouchStart={() => {
              isTouchingRef.current = true;
              setIsHovered(true);
            }}
            onTouchEnd={() => {
              isTouchingRef.current = false;
              setIsHovered(false);
              if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
              settleTimerRef.current = setTimeout(() => {
                normalizeLoopPosition();
              }, 140);
            }}
          >
            <div
              ref={trackRef}
              className={`flex items-start overflow-x-auto snap-x snap-mandatory scroll-smooth scroll-pl-4 sm:scroll-pl-6 pb-6 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
                !canLoop ? "justify-center px-4 sm:px-6" : "justify-start"
              }`}
            >
              {Array.from({ length: copyCount }, (_, copyIdx) => (
                <div
                  key={copyIdx}
                  aria-hidden={canLoop && copyIdx !== midCopyIndex}
                  className="flex shrink-0 items-start gap-4 sm:gap-6 pr-4 sm:pr-6"
                >
                  {events.map((event, idx) => (
                    <UpcomingEventCard
                      key={`${copyIdx}-${
                        event.event_ref || `${event.id}-${event.start_date}-${idx}`
                      }`}
                      event={event}
                      heightClassName="h-[420px] sm:h-[460px]"
                      className="snap-start shrink-0 w-[76vw] max-w-[310px] sm:w-[340px] sm:max-w-none"
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      )}

      <UpcomingEventsCalendarModal
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
      />
    </section>
  );
}
