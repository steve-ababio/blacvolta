"use client"
import { addToCalender, downloadFile, formatCurrency, getAccessToken } from "@/app/utils/utils";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AxiosError } from "axios";
import {
  Calendar,
  Download,
  ExternalLink,
  Heart,
  ListFilter,
  Loader2,
  MailPlus,
  QrCode,
  Share2,
  Ticket as TicketIcon,
} from "lucide-react";
import { ActionSheet } from "../action-sheet/action-sheet";
import GoogleMap from "@/app/components/google-map/google-map";
import { Ticket } from "@/app/types/types";
import TicketCard from "@/app/components/ticket-card/ticket-card";
import TicketQrModal, { CheckoutOrderItem } from "@/app/components/ticket-card/ticket-qr-modal";
import api from "@/app/lib/axios";

type EventDetailFooterProps = {
  id: string;
  checkoutEventId?: string;
  isVirtualInstance?: boolean;
  description: string;
  flyerImagePath: string;
  eventName: string;
  eventDate: string;
  venue: string;
  eventTime: string;
  phonenumber: string;
  long: number | string | null;
  lat: number | string | null;
  mapUrl?: string | null;
  externalUrl?: string | null;
  eventRef: string;
  tickets: Ticket[];
  ticketType: string;
};

interface RsvpRecord {
  status: "confirmed" | "waitlisted" | "cancelled" | string;
  confirmation_code?: string;
  qr_code?: { qr_code_data?: string };
  qr_code_data?: string;
}

export default function EventDetailFooter({
  id,
  checkoutEventId,
  isVirtualInstance = false,
  description,
  lat,
  long,
  mapUrl,
  externalUrl,
  eventRef,
  flyerImagePath,
  ticketType,
  phonenumber,
  tickets,
  venue,
  eventName,
  eventDate,
  eventTime,
}: EventDetailFooterProps) {
  const pathname = usePathname();
  const [downloading, setDownloading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // Ticket list & per-ticket quantity widgets (Section 3 & 4.1)
  const [ticketList, setTicketList] = useState<Ticket[]>(tickets);
  const [quantities, setQuantities] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    for (const t of tickets) {
      initial[t.id] = 1;
    }
    return initial;
  });
  const [isMultiCheckoutOpen, setIsMultiCheckoutOpen] = useState(false);

  // RSVP state (Section 5)
  const [rsvpState, setRsvpState] = useState<RsvpRecord | null>(null);
  const [rsvpLoading, setRsvpLoading] = useState(false);
  const [rsvpMessage, setRsvpMessage] = useState<string | null>(null);
  const [isRsvpPassOpen, setIsRsvpPassOpen] = useState(false);

  // Free event interest state (Section 6)
  const [interested, setInterested] = useState(false);
  const [interestedCount, setInterestedCount] = useState<number>(0);
  const [interestLoading, setInterestLoading] = useState(false);
  const [interestMessage, setInterestMessage] = useState<string | null>(null);

  const normalizedType = (ticketType || "Paid").toLowerCase();
  const effectiveCheckoutId = checkoutEventId || eventRef || id;

  useEffect(() => {
    setTicketList(tickets);
    setQuantities((prev) => {
      const next: Record<string, number> = {};
      for (const t of tickets) {
        next[t.id] = prev[t.id] ?? 1;
      }
      return next;
    });
  }, [tickets]);

  const reloadTickets = useCallback(async () => {
    try {
      const res = await api.get<{
        success: boolean;
        data?: { tickets?: Ticket[] };
      }>(`/api/events/${id}/tickets`);
      if (res.data?.success && Array.isArray(res.data?.data?.tickets)) {
        setTicketList(res.data.data.tickets);
      }
    } catch {
      // Keep current list on transient reload failure
    }
  }, [id]);

  // Load RSVP status when signed in (Section 5)
  const loadRsvpStatus = useCallback(async () => {
    if (normalizedType !== "rsvp" || !getAccessToken()) return;
    try {
      const res = await api.get<{
        success: boolean;
        data?: { has_rsvp?: boolean; rsvp?: RsvpRecord };
      }>(`/api/events/${id}/rsvp/status`);
      if (res.data?.success) {
        setRsvpState(res.data.data?.has_rsvp ? res.data.data.rsvp ?? null : null);
      }
    } catch {
      // Ignore if unauthenticated or unavailable
    }
  }, [id, normalizedType]);

  // Load Free event interest status (Section 6)
  const loadInterestStatus = useCallback(async () => {
    if (normalizedType !== "free") return;
    try {
      const res = await api.get<{
        success: boolean;
        data?: { interested?: boolean; interested_count?: number };
      }>(`/api/events/${id}/interest`);
      if (res.data?.success && res.data.data) {
        setInterested(Boolean(res.data.data.interested));
        setInterestedCount(Number(res.data.data.interested_count ?? 0));
      }
    } catch {
      // Ignore
    }
  }, [id, normalizedType]);

  useEffect(() => {
    void loadRsvpStatus();
    void loadInterestStatus();
  }, [loadRsvpStatus, loadInterestStatus]);

  const handleRsvpAction = async () => {
    setRsvpMessage(null);
    if (!getAccessToken()) {
      setRsvpMessage("Please sign in to RSVP for this event.");
      return;
    }

    setRsvpLoading(true);
    try {
      if (rsvpState && rsvpState.status !== "cancelled") {
        await api.delete(`/api/events/${id}/rsvp`);
        setRsvpState(null);
        setRsvpMessage("Your RSVP has been cancelled.");
      } else {
        const res = await api.post<{
          success: boolean;
          data?: RsvpRecord & { rsvp?: RsvpRecord };
        }>(`/api/events/${id}/rsvp`, { guest_count: 1 });
        const created = res.data?.data?.rsvp ?? res.data?.data ?? null;
        setRsvpState(created);
        if (created?.status === "confirmed") {
          setIsRsvpPassOpen(true);
        }
      }
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string; error?: string }>;
      if (axiosErr.response?.status === 409) {
        await loadRsvpStatus();
      } else {
        setRsvpMessage(
          axiosErr.response?.data?.message ||
            axiosErr.response?.data?.error ||
            "Unable to update RSVP right now."
        );
      }
    } finally {
      setRsvpLoading(false);
    }
  };

  const handleInterestToggle = async () => {
    setInterestMessage(null);
    if (!getAccessToken()) {
      setInterestMessage("Please sign in to mark interest in this event.");
      return;
    }

    setInterestLoading(true);
    try {
      let res;
      if (interested) {
        res = await api.delete<{
          success: boolean;
          data?: { interested?: boolean; interested_count?: number };
        }>(`/api/events/${id}/interest`);
      } else {
        try {
          res = await api.post<{
            success: boolean;
            data?: { interested?: boolean; interested_count?: number };
          }>(`/api/events/${id}/interest`);
        } catch (postErr) {
          const status = (postErr as AxiosError)?.response?.status;
          if (status === 404 || status === 405) {
            res = await api.get<{
              success: boolean;
              data?: { interested?: boolean; interested_count?: number };
            }>(`/api/events/${id}/interest`);
          } else {
            throw postErr;
          }
        }
      }
      if (res.data?.success) {
        if (res.data.data && typeof res.data.data.interested !== "undefined") {
          setInterested(Boolean(res.data.data.interested));
          if (typeof res.data.data.interested_count !== "undefined") {
            setInterestedCount(Number(res.data.data.interested_count));
          }
        } else {
          setInterested(!interested);
          setInterestedCount((prev) =>
            interested ? Math.max(0, prev - 1) : prev + 1
          );
        }
      }
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string; error?: string }>;
      if (axiosErr.response?.status === 403) {
        setInterestMessage("Sign up to say you're interested in an event.");
      } else {
        setInterestMessage(
          axiosErr.response?.data?.message ||
            axiosErr.response?.data?.error ||
            "Unable to update interest right now."
        );
      }
    } finally {
      setInterestLoading(false);
    }
  };

  const activePaidTickets = useMemo(
    () =>
      ticketList.filter(
        (t) =>
          !t.is_sold_out &&
          t.quantity_available > 0 &&
          (t.status === "active" || t.status === "On Sale" || !t.status)
      ),
    [ticketList]
  );

  const multiOrderItems: CheckoutOrderItem[] = useMemo(
    () =>
      activePaidTickets
        .filter((t) => (quantities[t.id] ?? 0) > 0)
        .slice(0, 10)
        .map((t) => ({ ticket: t, quantity: quantities[t.id] ?? 1 })),
    [activePaidTickets, quantities]
  );

  const multiOrderTotalQty = useMemo(
    () => multiOrderItems.reduce((sum, item) => sum + item.quantity, 0),
    [multiOrderItems]
  );
  const multiOrderSubtotal = useMemo(
    () =>
      multiOrderItems.reduce(
        (sum, item) => sum + Number(item.ticket.price) * item.quantity,
        0
      ),
    [multiOrderItems]
  );

  const actions = [
    {
      icon: <ListFilter className="h-7 w-7" strokeWidth={1.5} />,
      label: "Inquiry",
      onClick: () => makeInquiry(),
    },
    {
      icon: <Calendar className="h-7 w-7" strokeWidth={1.5} />,
      label: "Add to calendar",
      onClick: (e: React.MouseEvent) =>
        addToCalender(e, { eventDate, eventName, eventTime, venue, description }),
    },
    {
      icon: <MailPlus className="h-7 w-7" strokeWidth={1.5} />,
      label: "Follow Event",
      onClick: () => followEvent(),
    },
    {
      icon: <Download className="h-7 w-7" strokeWidth={1.5} />,
      label: "Download Flyer",
      onClick: (e: React.MouseEvent) => downloadEventFlyer(e, flyerImagePath),
    },
    {
      icon: <Share2 className="h-7 w-7" strokeWidth={1.5} />,
      label: "Share",
      onClick: () => handleShare(),
    },
  ];

  async function downloadEventFlyer(
    _e: React.MouseEvent,
    FlyerImagePath: string
  ) {
    setDownloading(true);
    try {
      const response = await fetch(`/api/image?imagepath=${FlyerImagePath}`);
      const imageblob = await response.blob();
      const imageurl = URL.createObjectURL(imageblob);
      downloadFile(imageurl, "eventflyer");
    } finally {
      setDownloading(false);
    }
  }

  const handleShare = async () => {
    if (!navigator.share) {
      alert("Sharing not supported on this browser");
      return;
    }
    const url = `https://blacvolta.com/event-details/${id}`;
    try {
      await navigator.share({
        title: eventName,
        text: description,
        url: url ?? window.location.href,
      });
    } catch (error) {
      console.error("Share failed:", error);
    }
  };

  function makeInquiry() {
    const linkElement = document.createElement("a");
    linkElement.href = `tel:${phonenumber}`;
    linkElement.click();
  }

  function followEvent() {
    // Reserved for future event follow endpoint
  }

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const loginHref = `/login?redirect=${encodeURIComponent(pathname || "/")}`;
  const rsvpQrValue =
    rsvpState?.qr_code?.qr_code_data ||
    rsvpState?.qr_code_data ||
    rsvpState?.confirmation_code ||
    `blacvolta://rsvp/${id}`;

  const showTicketsHeading =
    ticketList.length > 0 || (normalizedType === "external" && Boolean(externalUrl));
  const showTicketsSection =
    showTicketsHeading ||
    normalizedType === "free" ||
    (normalizedType === "rsvp" && ticketList.length === 0);

  return (
    <section className="space-y-6">
      {/* Tickets / Event Action Section */}
      {showTicketsSection && (
        <div>
          {showTicketsHeading && (
            <h2 className="text-white text-xl font-bold font-kamerik mb-4 text-left">
              Tickets
            </h2>
          )}

        {normalizedType === "external" && externalUrl ? (
          <div className="rounded-3xl bg-[#1c1c21] p-6">
            <a
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-blacvolta-gold transition-colors"
            >
              <TicketIcon className="w-4 h-4" />
              <span>Buy ticket</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        ) : normalizedType === "free" ? (
          <div className="space-y-3 rounded-3xl bg-[#1c1c21] p-6">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleInterestToggle}
                disabled={interestLoading}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors ${
                  interested
                    ? "bg-white text-black hover:bg-zinc-200"
                    : "bg-white/[0.08] text-white hover:bg-white/[0.15]"
                }`}
              >
                {interestLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Heart className={`w-4 h-4 ${interested ? "fill-current" : ""}`} />
                )}
                <span>{interested ? "Interested" : "I'm interested"}</span>
                {interestedCount > 0 && (
                  <span className="text-xs opacity-75">({interestedCount})</span>
                )}
              </button>

              <a
                href={`https://api.blacvolta.com/api/events/${id}/calendar.ics`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.08] text-sm text-white hover:bg-white/[0.15] transition-colors"
              >
                <Calendar className="w-4 h-4" />
                <span>Add to calendar (.ics)</span>
              </a>

              <a
                href={`https://api.blacvolta.com/api/events/${id}/calendar/google`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.08] text-sm text-white hover:bg-white/[0.15] transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Google Calendar</span>
              </a>
            </div>
            {interestMessage && (
              <p className="text-xs text-zinc-300">
                {interestMessage}{" "}
                {!getAccessToken() && (
                  <Link href={loginHref} className="underline text-white">
                    Sign in
                  </Link>
                )}
              </p>
            )}
          </div>
        ) : normalizedType === "rsvp" && ticketList.length === 0 ? (
          <div className="space-y-3 rounded-3xl bg-[#1c1c21] p-6">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleRsvpAction}
                disabled={rsvpLoading}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black font-semibold text-sm hover:bg-zinc-200 transition-colors disabled:opacity-60"
              >
                {rsvpLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  {rsvpState?.status === "confirmed"
                    ? "Cancel RSVP"
                    : rsvpState?.status === "waitlisted"
                    ? "Waitlisted (Cancel)"
                    : "RSVP"}
                </span>
              </button>

              {rsvpState?.status === "confirmed" && (
                <button
                  type="button"
                  onClick={() => setIsRsvpPassOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/[0.08] text-white text-sm font-medium hover:bg-white/[0.15] transition-colors"
                >
                  <QrCode className="w-4 h-4" />
                  <span>Show QR Pass</span>
                </button>
              )}
            </div>
            {rsvpMessage && (
              <p className="text-xs text-zinc-300">
                {rsvpMessage}{" "}
                {!getAccessToken() && (
                  <Link href={loginHref} className="underline text-white">
                    Sign in
                  </Link>
                )}
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-col items-start gap-5 w-full">
              {ticketList.map((ticket, index) => (
                <TicketCard
                  ticket={ticket}
                  eventId={id}
                  checkoutEventId={effectiveCheckoutId}
                  eventName={eventName}
                  eventDate={eventDate}
                  eventTime={eventTime}
                  isVirtualInstance={isVirtualInstance}
                  accentIndex={index}
                  key={ticket.id}
                  ticketType={ticketType}
                  eventRef={eventRef}
                  quantity={quantities[ticket.id] ?? 1}
                  onQuantityChange={(nextQty) =>
                    setQuantities((prev) => ({ ...prev, [ticket.id]: nextQty }))
                  }
                  onReloadTickets={reloadTickets}
                />
              ))}
            </div>

            {activePaidTickets.length > 1 && multiOrderTotalQty > 0 && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-[#1c1c21] p-5">
                <div>
                  <p className="text-sm font-semibold text-white">
                    Combined Order ({multiOrderTotalQty}{" "}
                    {multiOrderTotalQty === 1 ? "ticket" : "tickets"})
                  </p>
                  <p className="text-xs text-zinc-400">
                    Subtotal: {formatCurrency(multiOrderSubtotal)} (up to 10 ticket types)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMultiCheckoutOpen(true)}
                  className="px-5 py-2.5 rounded-xl bg-white text-black font-semibold text-sm hover:bg-zinc-200 transition-colors shrink-0"
                >
                  Checkout All Selected
                </button>
              </div>
            )}
          </div>
        )}
        </div>
      )}

      {/* About this event */}
      {description.length > 0 && (
        <div className="rounded-3xl bg-[#1c1c21] p-6 sm:p-7 text-left">
          <h2 className="font-kamerik text-white font-bold text-lg sm:text-xl mb-3">
            About this event
          </h2>
          <p className="text-sm sm:text-[15px] leading-relaxed font-normal text-zinc-300 whitespace-pre-line">
            {description}
          </p>
        </div>
      )}

      {/* Location Map */}
      {(venue || (lat && long) || mapUrl) && (
        <div className="rounded-3xl bg-[#1c1c21] p-4 sm:p-5">
          <GoogleMap lat={lat} lng={long} venue={venue} mapUrl={mapUrl} />
        </div>
      )}

      {/* Desktop Quick Actions (borderless cards) */}
      <div className="hidden sm:grid sm:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => makeInquiry()}
          className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-[#1c1c21] hover:bg-[#24242b] p-4 text-xs font-medium text-zinc-200 hover:text-white transition-colors"
        >
          <ListFilter className="h-5 w-5 text-blacvolta-gold" strokeWidth={1.75} />
          <span>Inquiry</span>
        </button>
        <button
          type="button"
          onClick={(e) =>
            addToCalender(e, { eventDate, eventName, eventTime, venue, description })
          }
          className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-[#1c1c21] hover:bg-[#24242b] p-4 text-xs font-medium text-zinc-200 hover:text-white transition-colors"
        >
          <Calendar className="h-5 w-5 text-blacvolta-gold" strokeWidth={1.75} />
          <span>Add to calendar</span>
        </button>
        <button
          type="button"
          onClick={(e) => downloadEventFlyer(e, flyerImagePath)}
          disabled={downloading}
          className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-[#1c1c21] hover:bg-[#24242b] p-4 text-xs font-medium text-zinc-200 hover:text-white transition-colors disabled:opacity-60"
        >
          {downloading ? (
            <Loader2 className="h-5 w-5 animate-spin text-blacvolta-gold" />
          ) : (
            <Download className="h-5 w-5 text-blacvolta-gold" strokeWidth={1.75} />
          )}
          <span>Download Flyer</span>
        </button>
        <button
          type="button"
          onClick={() => handleShare()}
          className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-[#1c1c21] hover:bg-[#24242b] p-4 text-xs font-medium text-zinc-200 hover:text-white transition-colors"
        >
          <Share2 className="h-5 w-5 text-blacvolta-gold" strokeWidth={1.75} />
          <span>Share</span>
        </button>
      </div>

      {/* Mobile Show More trigger */}
      <div className="sm:hidden">
        <button
          onClick={() => setIsOpen(true)}
          className="px-6 py-3 mb-5 font-semibold rounded-2xl bg-white text-black w-full hover:opacity-90 transition"
        >
          Show More
        </button>
      </div>

      <ActionSheet
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        actions={actions}
        columns={3}
      />

      {/* Combined multi-ticket checkout popup */}
      <TicketQrModal
        isOpen={isMultiCheckoutOpen}
        onClose={() => setIsMultiCheckoutOpen(false)}
        title={eventName}
        eventId={id}
        checkoutEventId={effectiveCheckoutId}
        eventDate={eventDate}
        isVirtualInstance={isVirtualInstance}
        items={multiOrderItems}
        onReloadTickets={reloadTickets}
      />

      {/* RSVP QR Pass popup */}
      <TicketQrModal
        isOpen={isRsvpPassOpen}
        onClose={() => setIsRsvpPassOpen(false)}
        title={eventName}
        eventId={id}
        checkoutEventId={effectiveCheckoutId}
        items={[]}
        mode="pass"
        eventName={eventName}
        eventImageUrl={flyerImagePath}
        passQrData={rsvpQrValue}
        passSubtitle={
          rsvpState?.confirmation_code
            ? `Confirmation: ${rsvpState.confirmation_code}`
            : "RSVP Confirmed"
        }
      />
    </section>
  );
}
