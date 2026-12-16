"use client";

import React, { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import useSWR from "swr";
import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react";
import PulseLoader from "@/app/components/pulseloader/pulseloader";
import { formatEventDate } from "@/app/utils/utils";
import UpcomingEventCard, {
  EventsApiResponse,
  extractEvents,
} from "./upcoming-event-card";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

const DESKTOP_STRIP_DAY_COUNT = 11;
const MOBILE_STRIP_DAY_COUNT = 5;

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Returns `count` consecutive days starting from `startDate`. */
function getStripDays(startDate: Date, count: number): Date[] {
  return Array.from({ length: count }, (_, i) => addDays(startDate, i));
}

const WEEKDAY_INITIALS = ["S", "M", "T", "W", "T", "F", "S"];

interface DarkMonthPickerSheetProps {
  isOpen: boolean;
  selectedDate: Date;
  today: Date;
  onSelectDate: (date: Date) => void;
  onClose: () => void;
}

function DarkMonthPickerSheet({
  isOpen,
  selectedDate,
  today,
  onSelectDate,
  onClose,
}: DarkMonthPickerSheetProps) {
  const [viewMonth, setViewMonth] = useState<Date>(
    () => new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
  );

  useEffect(() => {
    if (isOpen) {
      setViewMonth(
        new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
      );
    }
  }, [isOpen, selectedDate]);

  const monthStart = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 1);
  const nextMonthStart = new Date(
    viewMonth.getFullYear(),
    viewMonth.getMonth() + 1,
    1
  );
  const monthUrl = isOpen
    ? `https://api.blacvolta.com/api/events?date_from=${formatEventDate(
        monthStart
      )}&date_to=${formatEventDate(nextMonthStart)}&page=1&limit=100&status=published`
    : null;

  const { data } = useSWR<EventsApiResponse>(monthUrl, fetcher);

  if (!isOpen) return null;

  const firstWeekdayIndex = monthStart.getDay(); // 0=Sun..6=Sat
  const daysInMonth = new Date(
    viewMonth.getFullYear(),
    viewMonth.getMonth() + 1,
    0
  ).getDate();
  const leadingBlanks = Array.from({ length: firstWeekdayIndex });
  const monthDays = Array.from(
    { length: daysInMonth },
    (_, i) => new Date(viewMonth.getFullYear(), viewMonth.getMonth(), i + 1)
  );
  const monthHeading = viewMonth
    .toLocaleDateString("en-US", { month: "long", year: "numeric" })
    .toUpperCase();

  return (
    <div
      className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pick event date"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[420px] rounded-t-[32px] sm:rounded-[32px] bg-[#08080A] px-5 pt-3 pb-7 text-white shadow-[0_-24px_80px_rgba(0,0,0,0.9)]">
        {/* Top sheet drag bar */}
        <div
          aria-hidden="true"
          className="mx-auto mb-5 h-1 w-10 rounded-full bg-white/25"
        />

        {/* Month Navigation Header */}
        <div className="flex items-center justify-between px-1">
          <button
            type="button"
            onClick={() =>
              setViewMonth(
                (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
              )
            }
            aria-label="Previous month"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.08] text-zinc-200 hover:bg-white/[0.15] transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <span className="text-xs sm:text-sm font-bold tracking-[0.18em] text-white">
            {monthHeading}
          </span>

          <button
            type="button"
            onClick={() =>
              setViewMonth(
                (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
              )
            }
            aria-label="Next month"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.08] text-zinc-200 hover:bg-white/[0.15] transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Single-Letter Weekday Headers */}
        <div className="mt-5 mb-3 grid grid-cols-7 gap-2 text-center">
          {WEEKDAY_INITIALS.map((letter, idx) => (
            <span
              key={`${letter}-${idx}`}
              className="text-[11px] font-medium text-zinc-500"
            >
              {letter}
            </span>
          ))}
        </div>

        {/* Circular Day Grid */}
        <div className="grid grid-cols-7 gap-x-2 gap-y-2.5 text-center">
          {leadingBlanks.map((_, idx) => (
            <div key={`blank-${idx}`} />
          ))}

          {monthDays.map((day) => {
            const key = formatEventDate(day);
            const isSelected = isSameDay(day, selectedDate);
            const isTodayDay = isSameDay(day, today);

            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  onSelectDate(day);
                  onClose();
                }}
                aria-pressed={isSelected}
                className="group flex flex-col items-center justify-center focus:outline-none"
              >
                <span
                  className={`flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full text-sm font-medium transition-all ${
                    isSelected
                      ? "bg-white font-semibold text-black"
                      : isTodayDay
                      ? "border border-white/30 bg-white/[0.06] text-white group-hover:bg-white/[0.14]"
                      : "border border-white/[0.07] bg-white/[0.03] text-zinc-400 group-hover:bg-white/[0.1] group-hover:text-white"
                  }`}
                >
                  {day.getDate()}
                </span>
                {/* <span className="mt-1 h-3 text-[10px] font-medium leading-none text-zinc-400 tabular-nums">
                  {count > 0 ? count : ""}
                </span> */}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface UpcomingEventsCalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function UpcomingEventsCalendarModal({
  isOpen,
  onClose,
}: UpcomingEventsCalendarModalProps) {
  const pathname = usePathname();
  const today = useMemo(() => new Date(), []);
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [stripStart, setStripStart] = useState<Date>(() => addDays(new Date(), -2));
  const [stripCount, setStripCount] = useState<number>(DESKTOP_STRIP_DAY_COUNT);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isNavigatingToEvent, setIsNavigatingToEvent] = useState(false);

  // Reset navigation loader when modal closes or route changes
  useEffect(() => {
    if (!isOpen) {
      setIsNavigatingToEvent(false);
    }
  }, [isOpen]);

  useEffect(() => {
    setIsNavigatingToEvent(false);
  }, [pathname]);

  // Match visible strip count to viewport width (5 on mobile, 11 on desktop)
  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 768px)");
    const syncStripCount = () => {
      setStripCount(
        mediaQuery.matches ? DESKTOP_STRIP_DAY_COUNT : MOBILE_STRIP_DAY_COUNT
      );
    };
    syncStripCount();
    mediaQuery.addEventListener("change", syncStripCount);
    return () => mediaQuery.removeEventListener("change", syncStripCount);
  }, []);

  // Lock background scroll & close on Escape while open
  useEffect(() => {
    if (!isOpen) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isDatePickerOpen) {
          setIsDatePickerOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, isDatePickerOpen, onClose]);

  const stripDays = useMemo(
    () => getStripDays(stripStart, stripCount),
    [stripStart, stripCount]
  );

  // Keep selectedDate visible if viewport resizes from desktop (12) down to mobile (7)
  useEffect(() => {
    if (!stripDays.some((d) => isSameDay(d, selectedDate))) {
      setStripStart(addDays(selectedDate, -2));
    }
  }, [stripCount, selectedDate, stripDays]);

  const startDate = formatEventDate(selectedDate);
  const nextDate = useMemo(() => addDays(selectedDate, 1), [selectedDate]);
  const endDate = formatEventDate(nextDate);

  const eventUrl = isOpen
    ? `https://api.blacvolta.com/api/events?date_from=${startDate}&date_to=${endDate}&page=1&limit=100&status=published`
    : null;

  const { data, error, isLoading } = useSWR<EventsApiResponse>(
    eventUrl,
    fetcher
  );

  const sortedEvents = useMemo(() => {
    const raw = extractEvents(data);
    const virtualTemplateIds = new Set(
      raw
        .filter((e) => e.is_virtual_instance && (e.template_id ?? e.parentId))
        .map((e) => String(e.template_id ?? e.parentId))
    );
    const filtered = raw.filter(
      (e) => e.is_virtual_instance || !virtualTemplateIds.has(String(e.id))
    );
    return filtered.sort(
      (a, b) =>
        new Date(a.start_date).getTime() - new Date(b.start_date).getTime()
    );
  }, [data]);

  const jumpToDate = (target: Date) => {
    setSelectedDate(target);
    const inCurrentStrip = stripDays.some((d) => isSameDay(d, target));
    if (!inCurrentStrip) {
      setStripStart(addDays(target, -2));
    }
  };

  const shiftWindow = (direction: -1 | 1) => {
    const delta = direction * stripCount;
    setStripStart((prev) => addDays(prev, delta));
    setSelectedDate((prev) => addDays(prev, delta));
  };

  const shiftMonth = (months: number) => {
    setSelectedDate((prev) => {
      const targetMonthStart = new Date(
        prev.getFullYear(),
        prev.getMonth() + months,
        1
      );
      const maxDay = new Date(
        targetMonthStart.getFullYear(),
        targetMonthStart.getMonth() + 1,
        0
      ).getDate();
      const clampedDay = Math.min(prev.getDate(), maxDay);
      const nextDate = new Date(
        targetMonthStart.getFullYear(),
        targetMonthStart.getMonth(),
        clampedDay
      );
      setStripStart(addDays(nextDate, -2));
      return nextDate;
    });
  };

  if (isNavigatingToEvent) {
    return (
      <div
        className="fixed inset-0 z-[250] flex h-dvh w-screen items-center justify-center bg-[rgb(22,22,22)]"
        role="status"
        aria-live="polite"
        aria-label="Loading event"
      >
        <PulseLoader />
      </div>
    );
  }

  if (!isOpen) return null;

  const isSelectedToday = isSameDay(selectedDate, today);
  const monthYearLabel = selectedDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  const fullDateLabel = selectedDate.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div
      className="fixed inset-0 z-[150] flex items-center justify-center bg-black/85 font-kamerik"
      role="dialog"
      aria-modal="true"
      aria-label="Events calendar"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-dvh w-screen flex-col overflow-hidden bg-[#000000] text-white">
        {/* Top Calendar Section modeled strictly after the reference calendar */}
        <div className="relative z-10 shrink-0 bg-[#121213] px-4 pt-5 pb-5 sm:px-8 sm:pt-6">
          <div className="mx-auto w-full">
            {/* Compact Top Title Bar + Close */}
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-white">
                <Calendar className="h-5 w-5 text-zinc-300" aria-hidden="true" />
                <h2 className="text-base sm:text-lg font-semibold tracking-tight text-white">
                  Events Calendar
                </h2>
              </div>

              <div className="flex items-center gap-2">
                {!isSelectedToday && (
                  <button
                    type="button"
                    onClick={() => jumpToDate(new Date())}
                    className="rounded-lg bg-[#262629] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-[#323236] transition-colors"
                  >
                    Today
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setIsDatePickerOpen(true)}
                  aria-label="Pick a specific date"
                  title="Jump to date"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#262629] text-zinc-300 hover:bg-[#323236] hover:text-white transition-colors"
                >
                  <Calendar className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close calendar"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#262629] text-zinc-200 hover:bg-white hover:text-black transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Month & Year Bar */}
            <div className="flex items-center justify-between rounded-xl bg-[#1C1C1E] p-1.5">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#28282B] text-zinc-300 hover:bg-[#343438] hover:text-white transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <span className="text-sm sm:text-base font-medium text-zinc-200">
                {monthYearLabel}
              </span>

              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#28282B] text-zinc-300 hover:bg-[#343438] hover:text-white transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Horizontal Day Strip Container (5 days on mobile, 11 on desktop) */}
            <div className="mt-2.5 flex items-center gap-1.5 sm:gap-2.5 rounded-xl bg-[#1C1C1E] p-2">
              <button
                type="button"
                onClick={() => shiftWindow(-1)}
                aria-label={`Previous ${stripCount} days`}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#28282B] text-zinc-300 hover:bg-[#343438] hover:text-white transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div
                className={`grid flex-1 gap-1 sm:gap-1.5 ${
                  stripCount === MOBILE_STRIP_DAY_COUNT
                    ? "grid-cols-5"
                    : "grid-cols-11"
                }`}
              >
                {stripDays.map((day) => {
                  const selected = isSameDay(day, selectedDate);
                  const isTodayDay = isSameDay(day, today);
                  const dayNumber = String(day.getDate()).padStart(2, "0");
                  const weekdayShort = day.toLocaleDateString("en-US", {
                    weekday: "short",
                  });

                  return (
                    <button
                      key={formatEventDate(day)}
                      type="button"
                      onClick={() => setSelectedDate(day)}
                      aria-pressed={selected}
                      className={`flex flex-col items-center justify-center rounded-xl py-2 px-1 transition-colors focus:outline-none ${
                        selected
                          ? "bg-[#2C2C30] text-white"
                          : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200"
                      }`}
                    >
                      <span
                        className={`text-[11px] sm:text-xs font-medium leading-none ${
                          selected
                            ? "text-white"
                            : isTodayDay
                            ? "text-blacvolta-gold"
                            : "text-zinc-400"
                        }`}
                      >
                        {weekdayShort}
                      </span>
                      <span
                        className={`mt-1.5 text-base sm:text-lg font-medium leading-none tracking-tight ${
                          selected ? "text-white" : "text-zinc-200"
                        }`}
                      >
                        {dayNumber}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => shiftWindow(1)}
                aria-label={`Next ${stripCount} days`}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#28282B] text-zinc-300 hover:bg-[#343438] hover:text-white transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Event Cards Area */}
        <div className="flex-1 overflow-y-auto bg-[#000000] pt-2 pb-6">
        <div className="w-full px-5 sm:px-8 py-6 pb-12">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[0, 1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-[430px] sm:h-[460px] w-full rounded-[30px] bg-white/[0.06] animate-pulse"
                />
              ))}
            </div>
          ) : error ? (
            <div className="px-6 py-20 text-center">
              <p className="text-base font-medium text-red-400">
                Could not load events for {fullDateLabel}.
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Please try another date or check your connection.
              </p>
            </div>
          ) : sortedEvents.length === 0 ? (
            <div className="px-6 py-24 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-400">
                <Calendar className="h-5 w-5" />
              </div>
              <p className="text-lg font-semibold text-white">
                No events scheduled for {fullDateLabel}
              </p>
              <p className="mt-1 text-sm text-zinc-400">
                Select another day from the calendar strip above to explore upcoming events.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {sortedEvents.map((event, idx) => (
                <UpcomingEventCard
                  key={event.event_ref || `${event.id}-${event.start_date}-${idx}`}
                  event={event}
                  className="w-full"
                  onNavigate={() => setIsNavigatingToEvent(true)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
      </div>

      <DarkMonthPickerSheet
        isOpen={isDatePickerOpen}
        selectedDate={selectedDate}
        today={today}
        onSelectDate={(picked) => jumpToDate(picked)}
        onClose={() => setIsDatePickerOpen(false)}
      />
    </div>
  );
}
