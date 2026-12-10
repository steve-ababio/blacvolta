"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Ticket } from "@/app/types/types";
import { formatCurrency, formatDateWithOrdinal } from "@/app/utils/utils";
import TicketQrModal from "./ticket-qr-modal";

interface TicketCardProps {
  ticket: Ticket;
  eventId: string;
  checkoutEventId?: string;
  eventRef: string;
  eventName?: string;
  eventDate?: string;
  eventTime?: string;
  isVirtualInstance?: boolean;
  ticketType: string;
  accentIndex?: number;
  quantity?: number;
  onQuantityChange?: (nextQuantity: number) => void;
  onReloadTickets?: () => Promise<void> | void;
}

const ACCENT_PALETTE = [
  { stripBg: "#8CE02C", stripText: "#111810" }, // Lime green
  { stripBg: "#A8C4DC", stripText: "#111827" }, // Powder blue
  { stripBg: "#E6C275", stripText: "#14110A" }, // BlacVolta gold
  { stripBg: "#F48FB1", stripText: "#1F1017" }, // Rose pink
  { stripBg: "#5EEAD4", stripText: "#0B1F1C" }, // Mint teal
  { stripBg: "#FDA47E", stripText: "#231209" }, // Warm coral
  { stripBg: "#C4B5FD", stripText: "#171126" }, // Soft violet
  { stripBg: "#FDE047", stripText: "#1C1906" }, // Bright amber
  { stripBg: "#7DD3FC", stripText: "#0B1B26" }, // Sky cyan
  { stripBg: "#FCA5A5", stripText: "#240E0E" }, // Salmon red
];

function getTicketAccent(index: number) {
  if (index < ACCENT_PALETTE.length) {
    return ACCENT_PALETTE[index];
  }
  const hue = Math.round(((index * 137.508) % 360 + 360) % 360);
  return {
    stripBg: `hsl(${hue}, 76%, 68%)`,
    stripText: "#111827",
  };
}

const BARCODE_WIDTHS = [2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 2, 1, 3, 2, 1, 2, 1, 1, 3, 2];

const TicketCard = ({
  ticket,
  eventId,
  checkoutEventId,
  eventRef,
  eventName,
  eventDate,
  eventTime,
  isVirtualInstance = false,
  ticketType,
  accentIndex = 0,
  quantity: controlledQuantity,
  onQuantityChange,
  onReloadTickets,
}: TicketCardProps) => {
  const [uncontrolledQty, setUncontrolledQty] = useState(1);
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const quantity = controlledQuantity ?? uncontrolledQty;
  const maxQuantity = Math.min(ticket.quantity_available || 0, 50);

  const availabilityPercentage =
    ticket.quantity_total > 0
      ? (ticket.quantity_available / ticket.quantity_total) * 100
      : 0;
  const isLowStock = availabilityPercentage <= 20 && ticket.quantity_available > 0;
  const isSoldOut = Boolean(ticket.is_sold_out) || ticket.quantity_available <= 0;

  const accent = getTicketAccent(accentIndex);
  const serialCode = ticket.sku || String(ticket.ticket_type_id || ticket.id).padStart(10, "0");

  const setQuantity = (next: number) => {
    const clamped = Math.min(Math.max(1, maxQuantity || 1), Math.max(1, next));
    if (onQuantityChange) {
      onQuantityChange(clamped);
    } else {
      setUncontrolledQty(clamped);
    }
  };

  function buyTicket() {
    if (isSoldOut) return;
    setIsPopupOpen(true);
  }

  return (
    <div className="relative w-full">
      {/* Physical two-part museum-style ticket */}
      <div className="relative w-full flex flex-col sm:flex-row rounded-xl overflow-hidden shadow-[0_18px_45px_rgba(0,0,0,0.45)]">
        {/* Left Main Cream Body */}
        <div className="flex-1 flex flex-col justify-between bg-[#EBE6DB] text-[#141414]">
          <div className="p-5 sm:p-6 flex flex-col justify-between gap-5 flex-1">
            {/* Top Header Row: Emblem + Title + Serial/Code */}
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/assets/images/logo.png"
                    alt="BlacVolta"
                    className="w-7 h-7 object-contain invert shrink-0"
                  />
                  <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#141414] leading-tight">
                    BlacVolta
                    <br />
                    {eventName ? (
                      <span className="font-semibold tracking-normal normal-case text-neutral-700 line-clamp-1">
                        {eventName}
                      </span>
                    ) : (
                      "Live Pass"
                    )}
                  </span>
                </div>

                {ticket.description && (
                  <p className="text-xs text-neutral-600 line-clamp-2 pt-1 max-w-md">
                    {ticket.description}
                  </p>
                )}
              </div>

              <div className="text-right shrink-0 space-y-1">
                <div className="flex items-center justify-end gap-2">
                  <span
                    className="inline-block h-2.5 w-11 rounded-[2px]"
                    style={{ backgroundColor: accent.stripBg }}
                  />
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#141414]">
                    {isSoldOut ? "SOLD" : "BV"}
                  </span>
                </div>
                <p className="font-mono text-[11px] tracking-wider text-neutral-700">
                  {serialCode}
                </p>
                <p className="text-xl sm:text-2xl font-extrabold text-[#111111] tracking-tight pt-1">
                  {formatCurrency(ticket.price, ticket.currency || "GHS")}
                </p>
                <p
                  className={`text-[11px] font-medium ${
                    isLowStock ? "text-red-700" : "text-neutral-600"
                  }`}
                >
                  {isSoldOut
                    ? "Sold out"
                    : isLowStock
                    ? `Only ${ticket.quantity_available} left`
                    : `${ticket.quantity_available} / ${ticket.quantity_total} available`}
                </p>
              </div>
            </div>

            {(ticket.sale_start_date || ticket.sale_end_date) && (
              <p className="text-[11px] text-neutral-600">
                {ticket.sale_start_date &&
                  `From ${formatDateWithOrdinal(ticket.sale_start_date)}`}
                {ticket.sale_end_date &&
                  ` to ${formatDateWithOrdinal(ticket.sale_end_date)}`}
              </p>
            )}
          </div>

          {/* Bottom Colored Accent Strip */}
          <div
            className="px-5 sm:px-6 py-2.5 flex items-center justify-between gap-3 text-xs font-medium"
            style={{ backgroundColor: accent.stripBg, color: accent.stripText }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                aria-hidden="true"
                className="flex items-stretch gap-[1.5px] h-7 shrink-0"
              >
                {BARCODE_WIDTHS.slice(0, 16).map((w, idx) => (
                  <span
                    key={idx}
                    className="block h-full rounded-[0.5px]"
                    style={{ width: `${w}px`, backgroundColor: accent.stripText }}
                  />
                ))}
              </div>
              {eventDate && (
                <span className="font-mono text-[11px] sm:text-xs whitespace-nowrap">
                  {eventDate}
                </span>
              )}
            </div>

            <span className="font-bold text-xs sm:text-sm truncate">
              {ticket.name}
            </span>

            <span className="font-mono text-[11px] sm:text-xs whitespace-nowrap shrink-0">
              {eventTime || `${ticket.quantity_available} left`}
            </span>
          </div>
        </div>

        {/* Perforated Tear Divider */}
        <div
          aria-hidden="true"
          className="relative flex sm:flex-col items-center justify-between bg-[#0B0B0D] sm:w-0"
        >
          {/* Mobile horizontal dashed seam */}
          <div className="w-full border-t-2 border-dashed border-neutral-500/70 sm:hidden" />
          {/* Desktop vertical dashed seam + top/bottom notch cutouts */}
          <div className="hidden sm:block absolute inset-y-2 -left-[1px] border-l-2 border-dashed border-neutral-500/70 z-10" />
          <div className="hidden sm:block absolute -top-2.5 -left-2.5 w-5 h-5 rounded-full bg-[rgb(22,22,22)] z-20" />
          <div className="hidden sm:block absolute -bottom-2.5 -left-2.5 w-5 h-5 rounded-full bg-[rgb(22,22,22)] z-20" />
        </div>

        {/* Right Black Stub */}
        <div className="w-full sm:w-[220px] md:w-[235px] shrink-0 bg-[#0B0B0D] text-white p-4 sm:p-5 flex flex-col justify-between gap-4">
          {/* Stub Top: Accent Bar + Serial (desktop/tablet only) */}
          <div className="hidden sm:flex items-start justify-end gap-3">
            <div className="text-right space-y-1 min-w-0">
              <div className="flex items-center justify-end gap-1.5">
                <span
                  className="inline-block h-2 w-8 rounded-[1px]"
                  style={{ backgroundColor: accent.stripBg }}
                />
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-200">
                  BV
                </span>
              </div>
              <p className="font-mono text-[10px] text-zinc-400 truncate">
                {serialCode}
              </p>
            </div>
          </div>

          {/* Stub Middle: Barcode + Ticket/Time (sm+ only) & Quantity Widget */}
          <div className="flex items-center justify-between gap-3">
            {/* Decorative Ticket Barcode matching the reference stub on sm+ */}
            <div
              aria-hidden="true"
              className="hidden sm:flex flex-col gap-[2px] w-10 shrink-0 opacity-90"
            >
              {BARCODE_WIDTHS.map((h, idx) => (
                <span
                  key={idx}
                  className="block w-full bg-white rounded-[0.5px]"
                  style={{ height: `${h}px` }}
                />
              ))}
            </div>

            <div className="flex-1 flex flex-col sm:items-end gap-2">
              <div className="hidden sm:block text-right leading-tight">
                <p className="text-[11px] font-semibold text-white truncate max-w-[130px]">
                  {ticket.name}
                </p>
                {eventTime && (
                  <p className="text-[10px] font-mono text-zinc-400">
                    {eventTime}
                  </p>
                )}
              </div>

              {!isSoldOut && (
                <div className="flex items-center justify-between sm:justify-end w-full gap-2">
                  <span className="sm:hidden text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Quantity
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity - 1)}
                      disabled={quantity <= 1}
                      aria-label={`Decrease ${ticket.name} quantity`}
                      className="w-8 h-8 sm:w-7 sm:h-7 rounded-full border border-white/25 flex items-center justify-center text-white hover:bg-white/10 disabled:opacity-35 transition-colors"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-6 text-center text-sm font-bold text-white tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity + 1)}
                      disabled={quantity >= maxQuantity}
                      aria-label={`Increase ${ticket.name} quantity`}
                      className="w-8 h-8 sm:w-7 sm:h-7 rounded-full border border-white/25 flex items-center justify-center text-white hover:bg-white/10 disabled:opacity-35 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Stub Bottom CTA */}
          <button
            type="button"
            onClick={buyTicket}
            disabled={isSoldOut}
            className="w-full h-9 rounded-md font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-45 disabled:cursor-not-allowed"
            style={
              isSoldOut
                ? { backgroundColor: "#27272A", color: "#A1A1AA" }
                : { backgroundColor: accent.stripBg, color: accent.stripText }
            }
          >
            {isSoldOut
              ? "Sold Out"
              : ticketType === "RSVP"
              ? "Get RSVP"
              : "Buy Ticket"}
          </button>
        </div>
      </div>

      <TicketQrModal
        isOpen={isPopupOpen}
        onClose={() => setIsPopupOpen(false)}
        title={ticket.name}
        eventId={eventId}
        checkoutEventId={checkoutEventId || eventRef || eventId}
        eventDate={eventDate}
        isVirtualInstance={isVirtualInstance}
        items={[{ ticket, quantity }]}
        onQuantityChange={(_ticketId, nextQty) => setQuantity(nextQty)}
        onReloadTickets={onReloadTickets}
      />
    </div>
  );
};

export default TicketCard;
