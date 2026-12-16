"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import useSWR from "swr";
import { AxiosError } from "axios";
import { Calendar, Clock, Heart, Loader2 } from "lucide-react";
import api from "@/app/lib/axios";
import { BvEvent } from "@/app/types/types";
import { formatCurrency, formatDateTime, getAccessToken } from "@/app/utils/utils";

export type EventsApiResponse =
  | { success?: boolean; data?: BvEvent[] | { events?: BvEvent[] } }
  | BvEvent[];

export function deduplicateEvents(events: BvEvent[]): BvEvent[] {
  const result: BvEvent[] = [];
  const keyToIndex = new Map<string, number>();

  for (const event of events) {
    if (!event) continue;

    const keys: string[] = [];
    if (event.event_ref) {
      keys.push(`ref:${event.event_ref}`);
    }

    const parsedTime = event.start_date ? new Date(event.start_date).getTime() : NaN;
    const timeKey = Number.isFinite(parsedTime)
      ? String(parsedTime)
      : event.start_date || "";

    const canonicalId = event.template_id ?? event.parentId ?? event.id;
    if (canonicalId && timeKey) {
      keys.push(`series:${canonicalId}::${timeKey}`);
    }

    const titleKey = (event.title || "").trim().toLowerCase();
    if (titleKey && timeKey) {
      keys.push(`title:${titleKey}::${timeKey}`);
    }

    if (keys.length === 0 && event.id !== undefined && event.id !== null) {
      keys.push(`id:${event.id}`);
    }

    let existingIdx: number | undefined;
    for (const key of keys) {
      const found = keyToIndex.get(key);
      if (found !== undefined) {
        existingIdx = found;
        break;
      }
    }

    if (existingIdx !== undefined) {
      if (!result[existingIdx].is_virtual_instance && event.is_virtual_instance) {
        result[existingIdx] = event;
      }
      for (const key of keys) {
        keyToIndex.set(key, existingIdx);
      }
      continue;
    }

    const nextIdx = result.length;
    result.push(event);
    for (const key of keys) {
      keyToIndex.set(key, nextIdx);
    }
  }

  return result;
}

export function extractEvents(payload: EventsApiResponse | undefined): BvEvent[] {
  if (!payload) return [];
  if (Array.isArray(payload)) return deduplicateEvents(payload);
  if (Array.isArray(payload.data)) return deduplicateEvents(payload.data);
  if (payload.data && Array.isArray(payload.data.events)) {
    return deduplicateEvents(payload.data.events);
  }
  return [];
}

export function getEventShortDate(startDate?: string): string {
  if (!startDate) return "TBA";
  const parsed = new Date(startDate);
  if (isNaN(parsed.getTime())) return "TBA";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function getEventEntryLabel(event: BvEvent): string {
  const type = (event.ticket_type || "").toLowerCase();
  if (type === "free") return "Free";
  if (type === "rsvp") return "RSVP";
  if (Array.isArray(event.tickets) && event.tickets.length > 0) {
    const prices = event.tickets
      .map((t) => Number(t.price))
      .filter((p) => Number.isFinite(p) && p >= 0);
    if (prices.length > 0) {
      const minPrice = Math.min(...prices);
      const currency = event.tickets[0]?.currency || "GHS";
      return minPrice === 0 ? "Free" : formatCurrency(minPrice, currency);
    }
  }
  return event.ticket_type || "Paid";
}

export function getEventActionLabel(ticketType?: string): string {
  const normalized = (ticketType || "").toLowerCase();
  if (normalized === "rsvp") return "RSVP";
  if (normalized === "paid" || normalized === "external") return "Get Tickets";
  return "View Event";
}

interface InterestPayload {
  success?: boolean;
  data?: { interested?: boolean; interested_count?: number };
  interested?: boolean;
}

export function useEventInterest(event: BvEvent) {
  const pathname = usePathname();
  const interestEventId = String(
    event.template_id ?? event.parentId ?? event.id ?? event.event_ref ?? ""
  );
  const isFreeEvent = (event.ticket_type || "").toLowerCase() === "free";
  const hasToken = Boolean(getAccessToken());

  const { data: statusData, mutate } = useSWR<InterestPayload>(
    interestEventId && isFreeEvent && hasToken
      ? `/api/events/${interestEventId}/interest`
      : null,
    async (url: string) => {
      const res = await api.get<InterestPayload>(url);
      return res.data;
    }
  );

  const [isInterested, setIsInterested] = useState(false);
  const [isUpdatingInterest, setIsUpdatingInterest] = useState(false);
  const [interestNotice, setInterestNotice] = useState<string | null>(null);
  const [noticeRequiresAuth, setNoticeRequiresAuth] = useState(false);

  useEffect(() => {
    const serverInterested =
      statusData?.data?.interested ?? statusData?.interested;
    if (typeof serverInterested === "boolean") {
      setIsInterested(serverInterested);
    }
  }, [statusData]);

  // Keep repeated cards (e.g. infinite scroller copies & modal) in sync
  useEffect(() => {
    const onInterestSync = (ev: Event) => {
      const custom = ev as CustomEvent<{ eventId: string; interested: boolean }>;
      if (custom.detail?.eventId === interestEventId) {
        setIsInterested(custom.detail.interested);
      }
    };
    window.addEventListener("bv-interest-change", onInterestSync);
    return () => window.removeEventListener("bv-interest-change", onInterestSync);
  }, [interestEventId]);

  useEffect(() => {
    if (!interestNotice) return;
    const timer = setTimeout(() => {
      setInterestNotice(null);
      setNoticeRequiresAuth(false);
    }, 3500);
    return () => clearTimeout(timer);
  }, [interestNotice]);

  const toggleInterest = useCallback(
    async (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (isUpdatingInterest || !interestEventId) return;

      setInterestNotice(null);
      setNoticeRequiresAuth(false);
      if (!getAccessToken()) {
        setNoticeRequiresAuth(true);
        setInterestNotice("Sign in to save interest");
        return;
      }

      setIsUpdatingInterest(true);
      try {
        let res;
        if (isInterested) {
          res = await api.delete<InterestPayload>(
            `/api/events/${interestEventId}/interest`
          );
        } else {
          try {
            res = await api.post<InterestPayload>(
              `/api/events/${interestEventId}/interest`
            );
          } catch (postErr) {
            const status = (postErr as AxiosError)?.response?.status;
            if (status === 404 || status === 405) {
              res = await api.get<InterestPayload>(
                `/api/events/${interestEventId}/interest`
              );
            } else {
              throw postErr;
            }
          }
        }

        const payload = res.data;
        const ok =
          res.status >= 200 && res.status < 300 && payload?.success !== false;
        if (ok) {
          const serverValue = payload?.data?.interested ?? payload?.interested;
          const nextValue =
            typeof serverValue === "boolean" ? serverValue : !isInterested;
          setIsInterested(nextValue);
          window.dispatchEvent(
            new CustomEvent("bv-interest-change", {
              detail: { eventId: interestEventId, interested: nextValue },
            })
          );
          void mutate(
            {
              success: true,
              data: {
                interested: nextValue,
                interested_count: payload?.data?.interested_count,
              },
            },
            false
          );
        }
      } catch (err) {
        const axiosErr = err as AxiosError<{ message?: string; error?: string }>;
        const status = axiosErr.response?.status;
        if (status === 401) {
          setNoticeRequiresAuth(true);
          setInterestNotice("Sign in to save interest");
        } else if (status === 403) {
          setNoticeRequiresAuth(true);
          setInterestNotice("Sign up to mark interest");
        } else {
          setInterestNotice(
            axiosErr.response?.data?.message ||
              axiosErr.response?.data?.error ||
              "Could not update interest"
          );
        }
      } finally {
        setIsUpdatingInterest(false);
      }
    },
    [interestEventId, isInterested, isUpdatingInterest, mutate]
  );

  const loginHref = `/login?redirect=${encodeURIComponent(pathname || "/")}`;

  return {
    isInterested,
    isUpdatingInterest,
    interestNotice,
    noticeRequiresAuth,
    toggleInterest,
    loginHref,
  };
}

interface UpcomingEventCardProps {
  event: BvEvent;
  className?: string;
  heightClassName?: string;
  onNavigate?: () => void;
  isInteractive?: boolean;
  dimOpacity?: number;
}

export default function UpcomingEventCard({
  event,
  className = "snap-start shrink-0 w-[300px] sm:w-[340px]",
  heightClassName = "h-[430px] sm:h-[460px]",
  onNavigate,
  isInteractive = true,
  dimOpacity = 0,
}: UpcomingEventCardProps) {
  const {
    isInterested,
    isUpdatingInterest,
    interestNotice,
    noticeRequiresAuth,
    toggleInterest,
    loginHref,
  } = useEventInterest(event);

  const eventHref = `/app/events/${event.event_ref || event.id}`;
  const imageSrc =
    event.featured_image_url ||
    event.banner_image_url ||
    event.featured_image?.url ||
    event.cover_image?.value ||
    "/assets/images/event-default.png";
  const venueLabel =
    event.venue ||
    event.location?.name ||
    event.location_string ||
    event.location?.city ||
    "Accra";
  const organizerLabel = event.creator
    ? [event.creator.first_name, event.creator.last_name]
        .filter(Boolean)
        .join(" ")
        .trim() || "BlacVolta"
    : "BlacVolta";
  const dateText = getEventShortDate(event.start_date);
  const timeText = formatDateTime(event.start_date, event.timezone) || "TBA";
  const entryText = getEventEntryLabel(event);
  const categoryLabel =
    event.category || event.event_type_category || event.ticket_type || "Event";
  const actionLabel = getEventActionLabel(event.ticket_type);
  const descriptionText =
    event.short_description?.trim() ||
    event.description?.trim() ||
    `${venueLabel} • Hosted by ${organizerLabel}`;

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0
    ) {
      return;
    }
    onNavigate?.();
  };

  return (
    <article
      className={`group relative flex ${heightClassName} flex-col justify-between overflow-hidden rounded-[30px] bg-neutral-950 text-white shadow-[0_24px_60px_rgba(0,0,0,0.65)] select-none transform-gpu transition-transform duration-300 ease-out ${
        dimOpacity === 0 ? "hover:-translate-y-1" : ""
      } ${className}`}
    >
      {/* Full-bleed Event Background Image */}
      <img
        src={imageSrc}
        alt={event.title}
        onError={(e) => {
          e.currentTarget.src = "/assets/images/event-default.png";
        }}
        className="absolute inset-0 h-full w-full object-cover transform-gpu transition-transform duration-500 ease-out group-hover:scale-105"
        draggable={false}
      />

      {/* Smooth GPU-composited dark scrim for crisp text legibility at 60fps+ */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0b0f] via-[#0b0b0f]/92 via-52% to-transparent"
      />

      {dimOpacity > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 bg-black transition-opacity duration-300"
          style={{ opacity: dimOpacity }}
        />
      )}

      {/* Top-Right Circular Glass Interest / Tag Button */}
      <div className="relative z-10 flex items-center justify-end gap-2 p-4">
        {interestNotice && isInteractive && (
          noticeRequiresAuth ? (
            <Link
              href={loginHref}
              onClick={handleLinkClick}
              onPointerDown={(e) => e.stopPropagation()}
              className="rounded-full border border-white/15 bg-black/75 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md hover:bg-black/90 transition-colors"
            >
              {interestNotice}
            </Link>
          ) : (
            <span className="rounded-full border border-white/15 bg-black/75 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
              {interestNotice}
            </span>
          )
        )}
        <button
          type="button"
          onClick={toggleInterest}
          onPointerDown={(e) => e.stopPropagation()}
          disabled={isUpdatingInterest || !isInteractive}
          tabIndex={isInteractive ? 0 : -1}
          aria-label={isInterested ? "Remove interest" : "Mark interested"}
          aria-pressed={isInterested}
          className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors disabled:opacity-60 ${
            isInterested
              ? "border-white/20 bg-black/45 text-white hover:bg-black/65 shadow-[0_6px_20px_rgba(244,63,94,0.45)]"
              : "border-white/20 bg-black/45 text-white hover:bg-black/65"
          } ${!isInteractive ? "pointer-events-none" : ""}`}
        >
          {isUpdatingInterest ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Heart
              className={`h-4 w-4 ${isInterested ? "fill-current" : ""}`}
              aria-hidden="true"
            />
          )}
        </button>
      </div>

      {/* Bottom Overlaid Content Stack */}
      <div className="relative z-10 mt-auto flex flex-col p-5 text-left">
        {/* Title + Price/Entry Pill */}
        <div className="flex items-center justify-between gap-3">
          <h3 className="min-w-0 truncate text-lg sm:text-[20px] font-bold leading-tight text-white">
            {event.title}
          </h3>
          <span className="shrink-0 whitespace-nowrap rounded-full border border-white/15 bg-white/15 px-3 py-1 text-xs font-semibold text-white">
            {entryText}
          </span>
        </div>

        {/* Short Description */}
        <p className="mt-2 line-clamp-3 text-xs sm:text-[13px] leading-relaxed text-white/80">
          {descriptionText}
        </p>

        {/* Metadata Pills */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium text-white">
            <Calendar className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{dateText}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium text-white">
            <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{timeText}</span>
          </span>
          <span className="inline-flex max-w-[130px] items-center rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium text-white">
            <span className="truncate">{categoryLabel}</span>
          </span>
        </div>

        {/* Full-width White Pill CTA */}
        <Link
          href={eventHref}
          onClick={handleLinkClick}
          onPointerDown={(e) => e.stopPropagation()}
          tabIndex={isInteractive ? 0 : -1}
          className={`mt-4 block w-full rounded-full bg-white py-3 text-center text-xs sm:text-sm font-semibold text-neutral-950 shadow-lg transition-colors hover:bg-blacvolta-gold ${
            !isInteractive ? "pointer-events-none" : ""
          }`}
        >
          {actionLabel}
        </Link>
      </div>
    </article>
  );
}
