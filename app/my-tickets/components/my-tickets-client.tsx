"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AxiosError } from "axios";
import {
  ArrowRight,
  ExternalLink,
  QrCode,
  RefreshCw,
  Ticket as TicketIcon,
} from "lucide-react";
import NavBar from "@/app/components/navbar/navbar";
import Footer from "@/app/components/footer/footer";
import LoadingPage from "@/app/components/loading-page/loading-page";
import QrCodeSvg from "@/app/components/qr-code/qr-code";
import TicketQrModal from "@/app/components/ticket-card/ticket-qr-modal";
import { useAuth } from "@/app/context/auth-context";
import api from "@/app/lib/axios";
import { TicketResponse } from "@/app/types/types";
import { extractTicketQrValue, formatCurrency } from "@/app/utils/utils";
import { HeroEntrance, HeroItem, StaggerGroup, StaggerItem } from "@/app/components/motion/scroll-reveal";

type FilterTab = "all" | "active" | "used" | "past";

const BARCODE_BARS = [
  3, 1, 2, 1, 4, 1, 2, 2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 4, 1, 2, 1, 2, 3, 1, 2, 1,
];

function getEditorialDateParts(startDate?: string, endDate?: string) {
  if (!startDate) {
    return {
      month: "upcoming",
      dayLabel: "—",
      startHour: "8",
      startPeriod: "pm",
      endHour: "",
      endPeriod: "",
    };
  }
  const start = new Date(startDate);
  if (isNaN(start.getTime())) {
    return {
      month: "upcoming",
      dayLabel: "—",
      startHour: "8",
      startPeriod: "pm",
      endHour: "",
      endPeriod: "",
    };
  }

  const month = start.toLocaleString("en-US", { month: "long" }).toLowerCase();
  const startDay = start.getDate();

  let dayLabel = `${startDay}`;
  let endHour = "";
  let endPeriod = "";

  if (endDate) {
    const end = new Date(endDate);
    if (!isNaN(end.getTime())) {
      const endDay = end.getDate();
      if (endDay !== startDay && end.getMonth() === start.getMonth()) {
        dayLabel = `${startDay}-${endDay}`;
      }
      const rawEndHour = end.getHours();
      endPeriod = rawEndHour >= 12 ? "pm" : "am";
      endHour = String(rawEndHour % 12 || 12);
    }
  }

  const rawStartHour = start.getHours();
  const startPeriod = rawStartHour >= 12 ? "pm" : "am";
  const startHour = String(rawStartHour % 12 || 12);

  return { month, dayLabel, startHour, startPeriod, endHour, endPeriod };
}

function getStatusBadge(ticket: TicketResponse) {
  if (ticket.is_used) {
    return {
      label: "Used",
      classes: "bg-blue-100 text-blue-800 border-blue-200",
    };
  }
  if (ticket.status === "active") {
    return {
      label: "Active",
      classes: "bg-emerald-100 text-emerald-800 border-emerald-200",
    };
  }
  if (ticket.status === "cancelled") {
    return {
      label: "Cancelled",
      classes: "bg-red-100 text-red-800 border-red-200",
    };
  }
  return {
    label: "Expired",
    classes: "bg-neutral-200 text-neutral-700 border-neutral-300",
  };
}

function getDirectEventImage(event?: TicketResponse["event"]): string | null {
  if (!event) return null;
  return (
    event.featured_image_url ||
    event.banner_image_url ||
    event.image_url ||
    event.featured_image?.url ||
    event.cover_image?.value ||
    null
  );
}

export default function MyTicketsClient() {
  const { isAuthenticated, isAuthReady, logout } = useAuth();
  const [tickets, setTickets] = useState<TicketResponse[]>([]);
  const [eventImagesById, setEventImagesById] = useState<Record<number, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [selectedTicket, setSelectedTicket] = useState<TicketResponse | null>(
    null
  );
  const fetchedEventIdsRef = useRef<Set<number>>(new Set());

  const fetchMyTickets = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get<{
        success: boolean;
        data?: TicketResponse[] | { tickets?: TicketResponse[] };
      }>("/api/tickets/my-tickets", {
        params: { limit: 100 },
      });

      const raw = res.data?.data;
      const list = Array.isArray(raw) ? raw : raw?.tickets ?? [];
      setTickets(list);
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string; error?: string }>;
      if (axiosErr?.response?.status === 401) {
        logout();
        return;
      }
      setError(
        axiosErr?.response?.data?.message ||
          axiosErr?.response?.data?.error ||
          "Unable to load your tickets right now."
      );
    } finally {
      setIsLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    if (!isAuthReady) return;
    if (!isAuthenticated) {
      setIsLoading(false);
      setTickets([]);
      return;
    }
    void fetchMyTickets();
  }, [isAuthReady, isAuthenticated, fetchMyTickets]);

  // Fetch event images for any tickets whose summary payload lacks an image URL
  useEffect(() => {
    const missingEventIds = Array.from(
      new Set(
        tickets
          .filter(
            (t) =>
              t.event?.id &&
              !getDirectEventImage(t.event) &&
              !fetchedEventIdsRef.current.has(t.event.id)
          )
          .map((t) => t.event.id)
      )
    );

    if (missingEventIds.length === 0) return;

    let cancelled = false;
    (async () => {
      const results = await Promise.allSettled(
        missingEventIds.map(async (eventId) => {
          const res = await api.get<{
            data?: {
              featured_image_url?: string | null;
              banner_image_url?: string | null;
              image_url?: string | null;
              featured_image?: { url?: string } | null;
              cover_image?: { value?: string } | null;
            };
          }>(`/api/events/${eventId}`);
          const ev = res.data?.data;
          const img =
            ev?.featured_image_url ||
            ev?.banner_image_url ||
            ev?.image_url ||
            ev?.featured_image?.url ||
            ev?.cover_image?.value ||
            null;
          return { eventId, img };
        })
      );

      if (cancelled) return;
      missingEventIds.forEach((id) => fetchedEventIdsRef.current.add(id));
      const updates: Record<number, string> = {};
      for (const result of results) {
        if (result.status === "fulfilled" && result.value.img) {
          updates[result.value.eventId] = result.value.img;
        }
      }
      if (Object.keys(updates).length > 0) {
        setEventImagesById((prev) => ({ ...prev, ...updates }));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    switch (activeTab) {
      case "active":
        return tickets.filter((t) => t.status === "active" && !t.is_used);
      case "used":
        return tickets.filter((t) => t.is_used);
      case "past":
        return tickets.filter(
          (t) => t.status === "cancelled" || t.status === "expired"
        );
      default:
        return tickets;
    }
  }, [tickets, activeTab]);

  // Show the normal loading page while checking authentication status or loading tickets
  if (!isAuthReady || (isAuthenticated && isLoading && tickets.length === 0)) {
    return <LoadingPage />;
  }

  return (
    <div className="font-kamerik">
      <main className="w-full max-w-5xl mx-auto px-4 pt-28 pb-16 sm:pb-20">
        {!isAuthenticated ? (
          <div className="min-h-[60vh] flex items-center justify-center">
            <div className="w-full max-w-md rounded-2xl border border-white/10 bg-black/80 p-8 text-center shadow-2xl">
              <div className="mx-auto w-14 h-14 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center mb-5">
                <TicketIcon className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-white tracking-tight">
                Sign in to view your tickets
              </h1>
              <p className="mt-2 text-sm text-zinc-400">
                Access all your purchased event passes and entry QR codes in one place.
              </p>
              <Link
                href="/login?redirect=/my-tickets"
                className="mt-6 inline-flex items-center justify-center gap-2 w-full h-11 rounded-xl bg-white text-black font-semibold text-sm hover:bg-zinc-200 transition-colors"
              >
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : error ? (
          <div className="min-h-[60vh] flex items-center justify-center">
            <div className="w-full max-w-md rounded-2xl bg-red-500/5 p-8 text-center">
              <h1 className="text-xl font-semibold text-white">
                Could not load tickets
              </h1>
              <p className="mt-2 text-sm text-red-300">{error}</p>
              <button
                type="button"
                onClick={() => void fetchMyTickets()}
                className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-black text-sm font-semibold hover:bg-zinc-200 transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Try again</span>
              </button>
            </div>
          </div>
        ) : tickets.length === 0 ? (
          /* Empty page when no tickets exist */
          <div className="min-h-[62vh] flex items-center justify-center">
            <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.02] px-8 py-12 text-center shadow-2xl">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-center mb-6">
                <TicketIcon className="w-7 h-7 text-zinc-300" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                No tickets yet
              </h1>
              <p className="mt-2.5 text-sm text-zinc-400 leading-relaxed">
                You haven&apos;t purchased any event tickets yet. Once you buy a
                ticket, your pass and QR code will appear right here.
              </p>
              <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/home"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white text-black font-semibold text-sm hover:bg-zinc-200 transition-colors"
                >
                  <span>Explore Events</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => void fetchMyTickets()}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-white/15 text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/5 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Refresh</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Owned tickets list */
          <div className="space-y-8">
            <HeroEntrance>
            <HeroItem variant="clipUp" className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-6">
              <div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white">
                  My Tickets
                </h1>
                <p className="mt-1.5 text-sm text-zinc-400">
                  {tickets.length} {tickets.length === 1 ? "ticket" : "tickets"} owned
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { key: "all", label: "All" },
                    { key: "active", label: "Active" },
                    { key: "used", label: "Used" },
                    { key: "past", label: "Past" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                      activeTab === tab.key
                        ? "bg-white text-black"
                        : "bg-white/[0.05] text-zinc-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => void fetchMyTickets()}
                  aria-label="Refresh tickets"
                  className="p-2 rounded-full bg-white/[0.05] text-zinc-300 hover:bg-white/10 hover:text-white transition-colors"
                >
                  <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
                </button>
              </div>
            </HeroItem>
            </HeroEntrance>

            {filteredTickets.length === 0 ? (
              <div className="rounded-2xl  bg-white/[0.02] py-14 px-6 text-center">
                <p className="text-base font-medium text-white">
                  No {activeTab} tickets found
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab("all")}
                  className="mt-4 px-4 py-2 rounded-xl border border-white/15 text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/5 transition-colors"
                >
                  Show all tickets
                </button>
              </div>
            ) : (
              <StaggerGroup key={activeTab} staggerDelay={0.09} className="flex flex-col gap-6 max-w-3xl pb-4 sm:pb-0">
                {filteredTickets.map((ticket) => {
                  const badge = getStatusBadge(ticket);
                  const {
                    month,
                    dayLabel,
                    startHour,
                    startPeriod,
                    endHour,
                    endPeriod,
                  } = getEditorialDateParts(
                    ticket.event?.start_date,
                    ticket.event?.end_date
                  );
                  const tierPrice = ticket.ticket_type?.price
                    ? formatCurrency(
                        Number(ticket.ticket_type.price),
                        ticket.ticket_type.currency || "GHS"
                      )
                    : null;
                  const eventImage =
                    getDirectEventImage(ticket.event) ||
                    (ticket.event?.id
                      ? eventImagesById[ticket.event.id]
                      : undefined) ||
                    "/assets/images/event-default.png";

                  return (
                    <StaggerItem key={ticket.id} variant="cinematic">
                    <article
                      onClick={() =>{ 
                        setSelectedTicket(ticket);
                        document.body.style.overflow = "hidden";
                      }}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedTicket(ticket);
                        }
                      }}
                      className="group relative w-full bg-white text-[#111111] flex flex-col sm:flex-row overflow shadow-[0_20px_60px_rgba(0,0,0,0.65)] cursor-pointer transition-transform duration-200 hover:-translate-y-0.5"
                    >
                      {/* Corner & right-edge physical ticket punch cutouts */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-2 -left-2 w-4 h-4 rounded-full bg-[#050507] z-20"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-2 -left-2 w-4 h-4 rounded-full bg-[#050507] z-20"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-2 -right-2 w-4 h-4 rounded-full bg-[#050507] z-20"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-2 -right-2 w-4 h-4 rounded-full bg-[#050507] z-20"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none hidden sm:block absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#050507] z-20"
                      />

                      {/* Left Gutter + Event Photo */}
                      <div className="flex sm:w-[40%] shrink-0">
                        <div className="w-7 bg-white flex items-center justify-center border-r border-neutral-200 shrink-0 py-3">
                          <span className="text-[9px] tracking-[0.22em] text-neutral-500 uppercase -rotate-90 whitespace-nowrap select-none">
                            blacvolta
                          </span>
                        </div>

                        <div className="relative flex-1 h-48 sm:h-auto min-h-[210px] bg-neutral-900 overflow-hidden">
                          <img
                            src={eventImage}
                            alt={ticket.event?.title || "BlacVolta Event"}
                            onError={(e) => {
                              e.currentTarget.src = "/assets/images/event-default.png";
                            }}
                            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-l from-black/75 via-black/20 to-transparent" />

                          {/* Bold condensed time overlay matching "12/23 am/pm" */}
                          <div className="relative z-10 h-full flex items-center justify-end pr-3 text-white">
                            <div className="flex items-center gap-1 leading-none">
                              <div className="text-right">
                                <span className="block text-xl sm:text-2xl font-black tracking-tight">
                                  {startHour}
                                </span>
                                <span className="block text-sm sm:text-base font-extrabold lowercase -mt-1">
                                  {startPeriod}
                                </span>
                              </div>
                              {endHour && (
                                <>
                                  <span className="text-2xl font-extralight text-white/80 -rotate-6">
                                    /
                                  </span>
                                  <div className="text-left">
                                    <span className="block text-xl sm:text-2xl font-black tracking-tight">
                                      {endHour}
                                    </span>
                                    <span className="block text-sm sm:text-base font-extrabold lowercase -mt-1">
                                      {endPeriod}
                                    </span>
                                  </div>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Center Editorial Typography Panel */}
                      <div className="flex-1 px-5 py-4 sm:px-6 sm:py-5 flex flex-col justify-between gap-4 min-w-0">
                        {/* Top: Status + Lowercase Month/Day */}
                        <div className="flex items-start justify-between gap-3">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border ${badge.classes}`}
                          >
                            {badge.label}
                          </span>

                          <div className="text-right leading-none flex md:block gap-2">
                            <p className="text-2xl sm:text-[28px] font-light tracking-tight text-neutral-800 lowercase">
                              {month}
                            </p>
                            <p className="text-lg sm:text-xl font-light text-neutral-700 mt-0.5">
                              {dayLabel}
                            </p>
                          </div>
                        </div>

                        {/* Middle: Ticket Tier & Price */}
                        <div className="text-right leading-tight">
                          <p className="text-sm sm:text-base font-bold uppercase tracking-wide text-neutral-900">
                            {ticket.ticket_type?.name || "General"}
                          </p>
                          {tierPrice && (
                            <p className="text-xs sm:text-sm italic font-medium text-neutral-600">
                              {tierPrice}
                            </p>
                          )}
                        </div>

                        {/* Bottom: Bold Event Title + Dotted Rule + Actions */}
                        <div className="space-y-2.5">
                          <div>
                            <h2 className="text-base sm:text-lg font-black uppercase tracking-wide text-[#111111] truncate">
                              {ticket.event?.title || "BlacVolta Event"}
                            </h2>
                            <div className="mt-1.5 flex items-center">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#111111] shrink-0" />
                              <span className="h-[1px] flex-1 bg-neutral-700" />
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedTicket(ticket);
                              }}
                              className="inline-flex items-center gap-1.5 font-semibold text-[#111111] hover:underline underline-offset-4"
                            >
                              <QrCode className="w-3.5 h-3.5" />
                              <span>View QR Pass</span>
                            </button>

                            {ticket.event?.id && (
                              <Link
                                href={`/app/events/${ticket.event.id}`}
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 font-medium text-neutral-600 hover:text-black transition-colors"
                              >
                                <span>Event</span>
                                <ExternalLink className="w-3 h-3" />
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Perforated Tear Line + Right Barcode / Mobile QR Stub */}
                      <div className="relative border-t sm:border-t-0 sm:border-l border-dashed border-neutral-400 sm:w-[140px] shrink-0 px-5 py-4 sm:px-4 sm:py-5 flex items-center justify-between gap-3 bg-white">
                        {/* Mobile: Full Ticket Code on the left of the QR Code */}
                        <div className="sm:hidden flex items-center justify-between w-full gap-4">
                          <div className="min-w-0">
                            <p className="text-[10px] uppercase tracking-wider text-neutral-500 font-medium">
                              Ticket Code
                            </p>
                            <p className="text-xs font-mono font-semibold text-[#111111] break-all mt-0.5 select-all">
                              {ticket.ticket_number}
                            </p>
                          </div>
                          <div className="shrink-0">
                            <QrCodeSvg
                              value={extractTicketQrValue(ticket)}
                              size={76}
                              marginSize={2}
                              bgColor="#FFFFFF"
                              fgColor="#111111"
                            />
                          </div>
                        </div>

                        {/* Desktop: Ticket Code on the left of the Vertical Barcode */}
                        <div className="hidden sm:flex items-center justify-between w-full gap-2">
                          <div className="flex items-center justify-center h-36 [writing-mode:vertical-rl] rotate-180 text-[10px] font-mono tracking-wider text-neutral-700 whitespace-nowrap select-all">
                            {ticket.ticket_number}
                          </div>
                          <div
                            aria-hidden="true"
                            className="flex flex-col justify-between gap-[2px] w-14 h-36 py-1 pr-1 shrink-0"
                          >
                            {BARCODE_BARS.map((heightPx, idx) => (
                              <span
                                key={idx}
                                className="block w-full bg-[#111111]"
                                style={{ height: `${heightPx}px` }}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    </article>
                    </StaggerItem>
                  
                  );
                })}
              </StaggerGroup>
            )}
          </div>
        )}
      </main>
      <TicketQrModal
        isOpen={Boolean(selectedTicket)}
        onClose={() => {setSelectedTicket(null); document.body.style.overflow = "auto";}}
        title={selectedTicket?.ticket_type?.name || selectedTicket?.event?.title || "Event Ticket"}
        eventId={String(selectedTicket?.event?.id ?? "")}
        checkoutEventId={String(selectedTicket?.event?.id ?? "")}
        items={[]}
        mode="pass"
        eventName={selectedTicket?.event?.title || "BlacVolta Event"}
        eventImageUrl={
          getDirectEventImage(selectedTicket?.event) ||
          (selectedTicket?.event?.id
            ? eventImagesById[selectedTicket.event.id]
            : undefined) ||
          null
        }
        passQrData={extractTicketQrValue(selectedTicket)}
        passSubtitle={selectedTicket?.ticket_number}
      />
    </div>
  );
}
