"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AxiosError } from "axios";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Minus,
  Plus,
  Shield,
  Tag,
  X,
} from "lucide-react";
import api from "@/app/lib/axios";
import { Ticket, TicketResponse } from "@/app/types/types";
import { formatCurrency, getAccessToken } from "@/app/utils/utils";
import { loadPaystackInline } from "@/app/utils/paystack-popup";
import QrCodeSvg from "@/app/components/qr-code/qr-code";

export interface CheckoutOrderItem {
  ticket: Ticket;
  quantity: number;
}

interface FeePreviewResponse {
  currency: string;
  subtotal: string | number;
  platformFee: string | number;
  paystackFee: string | number;
  totalFees: string | number;
  totalAmount: string | number;
  platformFeeAbsorbed: boolean;
  discount: string | number;
}

interface InitializeCheckoutData {
  transaction_id: number;
  paystack_reference: string;
  authorization_url: string;
  access_code: string;
  amount: number;
  currency: string;
  expires_at: string;
  metadata?: {
    event_title?: string;
    total_tickets?: number;
    subtotal_amount?: string | number;
    discount_amount?: string | number;
    insurance_premium?: string | number;
    platform_fee?: string | number;
    paystack_fee?: string | number;
    total_amount?: string | number;
    platform_fee_absorbed?: boolean;
  };
}

interface InsuranceOffer {
  product_id: number;
  name: string;
  insurer: string;
  premium: number;
  currency: string;
  min_age: number;
  max_age: number;
  benefits: string[];
  exclusions: string[];
  required_fields: string[];
  optional_fields: string[];
  consent: string;
  max_people: number;
  others_consent?: string;
  already_covered?: boolean;
}

interface IssuedPolicy {
  policy_number?: string;
  insurer?: string;
  [key: string]: unknown;
}

export interface TicketQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  eventId: string; // numeric id for my-tickets / ticket reload
  checkoutEventId: string; // numeric id or event_ref for virtual instances
  eventDate?: string;
  isVirtualInstance?: boolean;
  items: CheckoutOrderItem[];
  onQuantityChange?: (ticketId: string, nextQuantity: number) => void;
  onReloadTickets?: () => Promise<void> | void;
  // Optional pre-issued pass mode (e.g., RSVP QR pass)
  mode?: "checkout" | "pass";
  passQrData?: string;
  passSubtitle?: string;
  eventName?: string;
  eventImageUrl?: string | null;
}

function extractApiError(err: unknown, fallback: string): string {
  const axiosErr = err as AxiosError<{
    message?: string;
    error?: string;
    code?: string;
    details?: Array<{ field?: string; message?: string }>;
  }>;
  const data = axiosErr?.response?.data;
  if (data?.details && Array.isArray(data.details) && data.details.length > 0) {
    return data.details.map((d) => d.message).filter(Boolean).join(" ") || fallback;
  }
  return data?.message || data?.error || fallback;
}

function formatFieldLabel(field: string): string {
  return field
    .replace(/_/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export default function TicketQrModal({
  isOpen,
  onClose,
  title,
  eventId,
  checkoutEventId,
  eventDate,
  isVirtualInstance = false,
  items,
  onQuantityChange,
  onReloadTickets,
  mode = "checkout",
  passQrData,
  passSubtitle,
  eventName,
  eventImageUrl,
}: TicketQrModalProps) {
  const pathname = usePathname();

  // Single-item quick stepper mirrors the primary ticket in the popup
  const primaryItem = items[0];
  const maxAllowed = primaryItem
    ? Math.min(primaryItem.ticket.quantity_available || 50, 50)
    : 50;

  const [localQty, setLocalQty] = useState<number>(primaryItem?.quantity ?? 1);
  const [feePreview, setFeePreview] = useState<FeePreviewResponse | null>(null);
  const [loadingFees, setLoadingFees] = useState(false);

  // Promo code state
  const [showPromoInput, setShowPromoInput] = useState(false);
  const [promoCodeInput, setPromoCodeInput] = useState("");
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [promoDiscount, setPromoDiscount] = useState<number>(0);
  const [promoMessage, setPromoMessage] = useState<string | null>(null);
  const [validatingPromo, setValidatingPromo] = useState(false);

  // Insurance (EventShield) state
  const [insuranceOffers, setInsuranceOffers] = useState<InsuranceOffer[]>([]);
  const [selectedOfferId, setSelectedOfferId] = useState<number | null>(null);
  const [insuranceDetails, setInsuranceDetails] = useState<Record<string, string>>({});
  const [insuranceConsent, setInsuranceConsent] = useState(false);

  // Checkout / Verify state
  const [isProcessing, setIsProcessing] = useState(false);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [initializedOrder, setInitializedOrder] =
    useState<InitializeCheckoutData | null>(null);

  // Issued tickets after payment verification
  const [issuedTickets, setIssuedTickets] = useState<TicketResponse[]>([]);
  const [issuedPolicies, setIssuedPolicies] = useState<IssuedPolicy[]>([]);
  const [activeTicketIndex, setActiveTicketIndex] = useState(0);
  const [resolvedEventImage, setResolvedEventImage] = useState<string | null>(
    eventImageUrl || null
  );

  const isSingleTicket = items.length === 1;
  const effectiveItems: CheckoutOrderItem[] = useMemo(() => {
    if (!isSingleTicket) return items;
    if (!primaryItem) return [];
    return [{ ticket: primaryItem.ticket, quantity: localQty }];
  }, [isSingleTicket, items, primaryItem, localQty]);

  const totalQuantity = useMemo(
    () => effectiveItems.reduce((sum, item) => sum + item.quantity, 0),
    [effectiveItems]
  );

  const subtotal = useMemo(
    () =>
      effectiveItems.reduce(
        (sum, item) => sum + Number(item.ticket.price) * item.quantity,
        0
      ),
    [effectiveItems]
  );

  useEffect(() => {
    if (isOpen && primaryItem) {
      setLocalQty(Math.max(1, primaryItem.quantity));
    }
  }, [isOpen, primaryItem?.ticket.id, primaryItem?.quantity]);

  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setError(null);
      setStatusMessage(null);
      setNeedsAuth(false);
      setInitializedOrder(null);
      setIssuedTickets([]);
      setIssuedPolicies([]);
      setActiveTicketIndex(0);
      return;
    }

    const scrollY = window.scrollY;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyPosition = document.body.style.position;
    const prevBodyTop = document.body.style.top;
    const prevBodyWidth = document.body.style.width;

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = "100%";

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.position = prevBodyPosition;
      document.body.style.top = prevBodyTop;
      document.body.style.width = prevBodyWidth;
      window.scrollTo(0, scrollY);
    };
  }, [isOpen]);

  // Resolve event image for pass mode if not passed directly
  useEffect(() => {
    setResolvedEventImage(eventImageUrl || null);
    if (!isOpen || mode !== "pass" || eventImageUrl || !eventId) return;

    let cancelled = false;
    (async () => {
      try {
        const res = await api.get<{
          success?: boolean;
          data?: {
            featured_image_url?: string | null;
            banner_image_url?: string | null;
          };
        }>(`/api/events/${eventId}`);
        const img =
          res.data?.data?.featured_image_url ||
          res.data?.data?.banner_image_url ||
          null;
        if (!cancelled && img) {
          setResolvedEventImage(img);
        }
      } catch {
        // Fallback to default logo handled in JSX
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isOpen, mode, eventImageUrl, eventId]);

  // Step 3: Fee preview (optional, no sign-in required)
  useEffect(() => {
    if (!isOpen || mode !== "checkout" || subtotal <= 0 || issuedTickets.length > 0) {
      setFeePreview(null);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        setLoadingFees(true);
        const res = await api.get<{ success: boolean; data: FeePreviewResponse }>(
          `/api/payments/fees/calculate`,
          {
            params: {
              subtotal: subtotal.toFixed(2),
              eventId: checkoutEventId,
            },
          }
        );
        if (!cancelled && res.data?.success && res.data?.data) {
          setFeePreview(res.data.data);
        }
      } catch {
        if (!cancelled) setFeePreview(null);
      } finally {
        if (!cancelled) setLoadingFees(false);
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isOpen, mode, subtotal, checkoutEventId, issuedTickets.length]);

  // Section 4.3: Load insurance offers when signed in
  useEffect(() => {
    if (!isOpen || mode !== "checkout") return;
    if (!getAccessToken()) return;

    let cancelled = false;
    (async () => {
      try {
        const res = await api.get<{ success: boolean; data: InsuranceOffer[] }>(
          `/api/insurance/offers`,
          { params: { event_id: checkoutEventId } }
        );
        if (!cancelled && res.data?.success && Array.isArray(res.data.data)) {
          setInsuranceOffers(res.data.data.filter((o) => !o.already_covered));
        }
      } catch {
        if (!cancelled) setInsuranceOffers([]);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isOpen, mode, checkoutEventId]);

  if (!isOpen) return null;

  const selectedOffer = insuranceOffers.find(
    (o) => o.product_id === selectedOfferId
  );

  const handleStepQuantity = (delta: number) => {
    if (!primaryItem || isProcessing || issuedTickets.length > 0) return;
    const next = Math.min(maxAllowed, Math.max(1, localQty + delta));
    setLocalQty(next);
    setError(null);
    setInitializedOrder(null);
    onQuantityChange?.(primaryItem.ticket.id, next);
  };

  const handleApplyPromo = async () => {
    const code = promoCodeInput.trim();
    if (!code) return;
    if (!getAccessToken()) {
      setNeedsAuth(true);
      setError("Please sign in to apply a promo code.");
      return;
    }

    setValidatingPromo(true);
    setPromoMessage(null);
    setError(null);

    try {
      const res = await api.post<{
        success: boolean;
        data?: { valid: boolean; discount_amount?: number; error?: string };
      }>(`/api/events/${checkoutEventId}/promo-codes/validate`, {
        code,
        order_amount: subtotal,
        ticket_types: effectiveItems.map((item) => ({
          ticket_type_id: item.ticket.ticket_type_id,
          quantity: item.quantity,
        })),
      });

      const data = res.data?.data;
      if (res.data?.success && data?.valid) {
        setAppliedPromoCode(code);
        setPromoDiscount(Number(data.discount_amount ?? 0));
        setPromoMessage(
          `Promo "${code}" applied (-${formatCurrency(Number(data.discount_amount ?? 0))})`
        );
      } else {
        setAppliedPromoCode(null);
        setPromoDiscount(0);
        setPromoMessage(data?.error || "Promo code is not valid.");
      }
    } catch (err) {
      setAppliedPromoCode(null);
      setPromoDiscount(0);
      setPromoMessage(extractApiError(err, "Could not validate promo code."));
    } finally {
      setValidatingPromo(false);
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromoCode(null);
    setPromoDiscount(0);
    setPromoCodeInput("");
    setPromoMessage(null);
  };

  const fetchCustomerTickets = async (expectedReference?: string) => {
    try {
      const res = await api.get<{
        success: boolean;
        data?: TicketResponse[] | { tickets?: TicketResponse[] };
      }>(`/api/tickets/my-tickets`, {
        params: {
          event_id: eventId,
          limit: 20,
        },
      });
      const raw = res.data?.data;
      const list = Array.isArray(raw) ? raw : raw?.tickets ?? [];
      if (list.length > 0) {
        setIssuedTickets(list);
        setActiveTicketIndex(0);
        setStatusMessage("Payment confirmed! Your ticket QR code is ready.");
      } else {
        setStatusMessage(
          expectedReference
            ? `Payment confirmed (${expectedReference}). Check "My Tickets" for your pass.`
            : "Payment confirmed! Check \"My Tickets\" for your pass."
        );
      }
    } catch {
      setStatusMessage("Payment confirmed! Check \"My Tickets\" for your pass.");
    }
  };

  const verifyPayment = async (paystackReference: string, attempt = 0) => {
    setIsProcessing(true);
    setError(null);
    setStatusMessage("Confirming your payment...");

    try {
      const res = await api.post<{
        success: boolean;
        data?: {
          success: boolean;
          message?: string;
          purchase_id?: number;
          tickets?: TicketResponse[];
          policies?: IssuedPolicy[];
        };
      }>(`/api/payments/verify`, {
        paystack_reference: paystackReference,
      });

      const verifyData = res.data?.data;
      if (verifyData?.success) {
        const ticketsList = verifyData.tickets ?? [];
        setIssuedTickets(ticketsList);
        setIssuedPolicies(verifyData.policies ?? []);
        setActiveTicketIndex(0);
        setStatusMessage("Payment confirmed! Show this QR code at entry.");
        if (ticketsList.length === 0) {
          await fetchCustomerTickets(paystackReference);
        }
      } else {
        setStatusMessage(null);
        setError(
          verifyData?.message || "Payment failed. Please try again."
        );
      }
    } catch (err) {
      const axiosErr = err as AxiosError;
      const status = axiosErr?.response?.status;

      // Section 6: 409 means already confirmed (e.g. webhook) -> Treat as success & load tickets
      if (status === 409) {
        await fetchCustomerTickets(paystackReference);
        return;
      }

      if (status === 404) {
        setStatusMessage(null);
        setError("Payment reference was not found. Please try again.");
        return;
      }

      // Section 6: 502 or no answer -> do not tell customer payment failed; retry once/twice then load my-tickets
      if (!status || status === 502) {
        if (attempt < 2) {
          setStatusMessage("Confirming your payment with Paystack...");
          await new Promise((resolve) => setTimeout(resolve, 2500));
          await verifyPayment(paystackReference, attempt + 1);
          return;
        }
        setStatusMessage(
          "Your payment is being confirmed. Loading your tickets..."
        );
        await fetchCustomerTickets(paystackReference);
        return;
      }

      setStatusMessage(null);
      setError(extractApiError(err, "Unable to confirm payment."));
    } finally {
      setIsProcessing(false);
    }
  };

  // Core PDF checkout flow (Steps 4, 5, 6, 7)
  const buyTicket = async () => {
    if (isProcessing) return;
    setError(null);
    setStatusMessage(null);
    setNeedsAuth(false);

    if (!getAccessToken()) {
      setNeedsAuth(true);
      setError("Please sign in to purchase tickets.");
      return;
    }

    if (effectiveItems.length === 0 || totalQuantity <= 0) {
      setError("Select at least 1 ticket.");
      return;
    }

    if (effectiveItems.length > 10) {
      setError("You can purchase at most 10 ticket types per order.");
      return;
    }

    if (selectedOffer) {
      for (const field of selectedOffer.required_fields) {
        if (!insuranceDetails[field]?.trim()) {
          setError(`${formatFieldLabel(field)} is required for EventShield cover.`);
          return;
        }
      }
      if (!insuranceConsent) {
        setError("Please accept the EventShield cover consent to include insurance.");
        return;
      }
    }

    setIsProcessing(true);

    try {
      // Step 4: POST /payments/events/initialize (never /tickets/purchase, never save_payment_method)
      const body: Record<string, unknown> = {
        eventId: checkoutEventId,
        tickets: effectiveItems.map((item) => ({
          ticketId: String(item.ticket.id || item.ticket.ticket_type_id),
          quantity: item.quantity,
        })),
      };

      if (appliedPromoCode) {
        body.promo_code = appliedPromoCode;
      }

      if (selectedOffer) {
        body.insurance = {
          product_id: selectedOffer.product_id,
          consent: true,
          details: insuranceDetails,
        };
      }

      const initRes = await api.post<{
        success: boolean;
        data: InitializeCheckoutData;
      }>(`/api/payments/events/initialize`, body);

      const checkoutData = initRes.data?.data;
      if (!initRes.data?.success || !checkoutData?.access_code) {
        setError("Could not initialize checkout. Please try again.");
        setIsProcessing(false);
        return;
      }

      setInitializedOrder(checkoutData);

      // Step 5: Open Paystack popup with access_code (never same-tab redirect to authorization_url)
      await loadPaystackInline();
      if (!window.PaystackPop) {
        setError("Payment popup failed to load. Please try again.");
        setIsProcessing(false);
        return;
      }

      const popup = new window.PaystackPop();
      popup.resumeTransaction(checkoutData.access_code, {
        onSuccess: () => {
          void verifyPayment(checkoutData.paystack_reference);
        },
        onCancel: () => {
          setIsProcessing(false);
          setStatusMessage("Payment cancelled. You have not been charged.");
        },
        onError: () => {
          setIsProcessing(false);
          setError("Payment could not start. Please try again.");
        },
      });
    } catch (err) {
      setIsProcessing(false);
      const axiosErr = err as AxiosError<{ code?: string; message?: string; error?: string }>;
      const status = axiosErr?.response?.status;
      const code = axiosErr?.response?.data?.code;

      if (status === 401) {
        setNeedsAuth(true);
        setError("Your session expired. Please sign in again and retry.");
        return;
      }

      if (status === 409 && code === "INSUFFICIENT_INVENTORY") {
        setError("Not enough tickets left. Refreshing available tickets...");
        await onReloadTickets?.();
        return;
      }

      if (status === 502) {
        setError("Payment gateway could not respond. Please try again.");
        return;
      }

      setError(extractApiError(err, "Unable to start checkout. Please try again."));
    }
  };


  
  // Determine which QR payload to show in the top slot
  const activeIssuedTicket = issuedTickets[activeTicketIndex];
  const qrValue =
    mode === "pass"
      ? passQrData || `blacvolta://rsvp/${eventId}`
      : activeIssuedTicket?.qr_code?.qr_code_data ||
        activeIssuedTicket?.ticket_number ||
        initializedOrder?.paystack_reference ||
        `blacvolta://event/${checkoutEventId}/ticket/${primaryItem?.ticket.id ?? "order"}?qty=${totalQuantity}`;
  const previewAmount =
    initializedOrder?.amount ??
    (feePreview
      ? Math.max(0, Number(feePreview.totalAmount) - promoDiscount)
      : Math.max(0, subtotal - promoDiscount)) +
      (selectedOffer ? Number(selectedOffer.premium) : 0);

  const platformFeeAbsorbed =
    initializedOrder?.metadata?.platform_fee_absorbed ??
    feePreview?.platformFeeAbsorbed ??
    false;

  const loginHref = `/login?redirect=${encodeURIComponent(pathname || "/")}`;

  return (
    <div
      className="fixed inset-0 z-[150] flex items-center justify-center bg-black/75 backdrop-blur-md md:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ticket-popup-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isProcessing) {
          onClose();
        }
      }}
    >
      <div className="relative w-full max-w-[460px] rounded-none md:max-w-[360px] md:rounded-2xl h-dvh md:h-auto bg-[#0d0d10] text-white px-7 py-8 shadow-[0_24px_80px_rgba(0,0,0,0.85)] my-auto">
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          disabled={isProcessing}
          aria-label="Close popup"
          className="absolute right-4 top-4 p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-40"
        >
          <X className="w-6 h-6 md:w-8 md:h-8" />
        </button>

        {/* Top center QR code */}
        <div className="flex flex-col items-center mt-16 md:mt-8">
          <div className="p-2 rounded-xl bg-white shadow-lg">
            <QrCodeSvg value={qrValue} size={240} />
          </div>
          <div
            aria-hidden="true"
            className="w-32 h-2.5 rounded-full bg-white/10 blur-[4px] mt-2.5"
          />
        </div>

        {/* Title & Event Info */}
        {mode === "pass" ? (
          <div className="mt-4 space-y-2.5">
            {eventName && eventName !== title ? (
              <>
                <h3
                  id="ticket-popup-title"
                  className="text-xl text-center font-semibold text-white tracking-tight"
                >
                  {title}
                </h3>
                <div className="inline-flex items-center justify-center gap-2.5 max-w-full px-2 pl-5">
                  <img
                    src={resolvedEventImage || "/assets/images/logo.png"}
                    alt={eventName}
                    onError={(e) => {
                      e.currentTarget.src = "/assets/images/logo.png";
                    }}
                    className="w-10 h-11 rounded-md object-cover border-[3px] border-white shrink-0 bg-zinc-900"
                  />
                  <span className="text-sm font-medium text-zinc-300 truncate">
                    {eventName}
                  </span>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center gap-2.5 px-2 pl-5">
                <img
                  src={resolvedEventImage || "/assets/images/logo.png"}
                  alt={eventName || title}
                  onError={(e) => {
                    e.currentTarget.src = "/assets/images/logo.png";
                  }}
                  className="w-10 h-10 rounded-md object-cover border-[3px] border-white shrink-0 bg-zinc-900"
                />
                <h3
                  id="ticket-popup-title"
                  className="text-xl font-semibold text-white tracking-tight truncate"
                >
                  {eventName || title}
                </h3>
              </div>
            )}
            {passSubtitle && (
              <p className="text-[13px] md:text-sm font-mono text-zinc-300 ml-3 bg-zinc-400/10 p-2 rounded-lg">
                {passSubtitle}
              </p>
            )}
            <p className="text-xs text-zinc-500 pl-5">
              Present this QR code at the venue entrance.
            </p>
          </div>
        ) : (
          <h3
            id="ticket-popup-title"
            className="mt-4 text-center text-xl font-semibold text-white tracking-tight"
          >
            {title}
          </h3>
        )}

        {mode === "pass" ? null : issuedTickets.length > 0 ? (
          /* Post-purchase issued ticket view */
          <div className="mt-4 text-center space-y-3">
            <div className="inline-flex items-center gap-1.5 text-emerald-300 bg-emerald-500/15 border border-emerald-500/25 px-3 py-1 rounded-full text-xs font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Ticket Confirmed</span>
            </div>

            {activeIssuedTicket && (
              <p className="text-xs font-mono text-zinc-300">
                {activeIssuedTicket.ticket_number}
              </p>
            )}

            {issuedTickets.length > 1 && (
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setActiveTicketIndex((prev) =>
                      prev === 0 ? issuedTickets.length - 1 : prev - 1
                    )
                  }
                  aria-label="Previous ticket QR"
                  className="w-8 h-8 rounded-full border border-white/15 flex items-center justify-center text-zinc-300 hover:border-white/35 hover:text-white transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-medium text-zinc-300">
                  Ticket {activeTicketIndex + 1} of {issuedTickets.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setActiveTicketIndex((prev) =>
                      prev === issuedTickets.length - 1 ? 0 : prev + 1
                    )
                  }
                  aria-label="Next ticket QR"
                  className="w-8 h-8 rounded-full border border-white/15 flex items-center justify-center text-zinc-300 hover:border-white/35 hover:text-white transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {isVirtualInstance && eventDate && (
              <p className="text-[11px] text-zinc-400">
                Selected date: {eventDate}
              </p>
            )}

            {issuedPolicies.length > 0 && (
              <p className="text-[11px] text-zinc-400">
                EventShield cover active ({issuedPolicies.length}{" "}
                {issuedPolicies.length === 1 ? "policy" : "policies"}).
              </p>
            )}
          </div>
        ) : (
          /* Pre-purchase view matching the exact quantity stepper layout */
          <>
            {isSingleTicket ? (
              <div className="mt-6 flex items-center justify-center gap-7">
                
                <button
                  type="button"
                  onClick={() => handleStepQuantity(-1)}
                  disabled={isProcessing || localQty <= 1}
                  aria-label="Decrease quantity"
                  className="w-12 h-12 rounded-full border border-white/15 bg-white/[0.03] flex items-center justify-center text-zinc-300 hover:border-white/35 hover:text-white hover:bg-white/[0.08] disabled:opacity-35 transition-colors"
                >
                  <Minus className="w-5 h-5" />
                </button>

                <div className="min-w-[60px] text-center">
                  <div className="text-[40px] font-bold leading-none text-white tabular-nums">
                    {localQty}
                  </div>
                  <div className="mt-1 text-xs text-zinc-400">
                    {localQty === 1 ? "ticket" : "tickets"}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleStepQuantity(1)}
                  disabled={isProcessing || localQty >= maxAllowed}
                  aria-label="Increase quantity"
                  className="w-12 h-12 rounded-full border border-white/15 bg-white/[0.03] flex items-center justify-center text-zinc-300 hover:border-white/35 hover:text-white hover:bg-white/[0.08] disabled:opacity-35 transition-colors"
                >
                  <Plus className="w-5 h-5" />
                </button>
                
              </div>
            ) : (
              <div className="mt-5 space-y-2 border-y border-white/10 py-3">
                {effectiveItems.map((item) => (
                  <div
                    key={item.ticket.id}
                    className="flex items-center justify-between text-xs text-zinc-300"
                  >
                    <span className="font-medium truncate pr-2">
                      {item.quantity} × {item.ticket.name}
                    </span>
                    <span className="font-semibold text-white shrink-0">
                      {formatCurrency(item.ticket.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Live estimate / order summary */}
            <div className="mt-5 rounded-xl bg-white/[0.04] border border-white/[0.07] px-3.5 py-2.5 text-xs space-y-1">
              <div className="flex items-center justify-between text-zinc-400">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              {feePreview && !platformFeeAbsorbed && Number(feePreview.totalFees) > 0 && (
                <div className="flex items-center justify-between text-zinc-400">
                  <span>Est. Fees</span>
                  <span>{formatCurrency(Number(feePreview.totalFees))}</span>
                </div>
              )}
              {platformFeeAbsorbed && (
                <p className="text-[11px] text-emerald-400 font-medium">
                  Service fee paid by the organiser
                </p>
              )}
              {promoDiscount > 0 && (
                <div className="flex items-center justify-between text-emerald-400">
                  <span>Discount ({appliedPromoCode})</span>
                  <span>-{formatCurrency(promoDiscount)}</span>
                </div>
              )}
              {selectedOffer && (
                <div className="flex items-center justify-between text-zinc-400">
                  <span>{selectedOffer.name}</span>
                  <span>{formatCurrency(selectedOffer.premium)}</span>
                </div>
              )}
              <div className="flex items-center justify-between pt-1.5 border-t border-white/10 text-sm font-semibold text-white">
                <span>{initializedOrder ? "Amount to pay" : "Est. Total"}</span>
                <span className="flex items-center gap-1.5">
                  {loadingFees && (
                    <Loader2 className="w-3 h-3 animate-spin text-zinc-400" />
                  )}
                  {formatCurrency(previewAmount)}
                </span>
              </div>
            </div>

            {/* Optional Promo Code */}
            <div className="mt-3">
              {!showPromoInput && !appliedPromoCode ? (
                <button
                  type="button"
                  onClick={() => setShowPromoInput(true)}
                  className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors"
                >
                  <Tag className="w-3.5 h-3.5" />
                  <span>Have a promo code?</span>
                </button>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={promoCodeInput}
                      onChange={(e) => setPromoCodeInput(e.target.value.toUpperCase())}
                      placeholder="Promo code"
                      disabled={Boolean(appliedPromoCode) || validatingPromo}
                      className="flex-1 h-9 rounded-lg border border-white/15 bg-white/[0.03] px-3 text-xs text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none"
                    />
                    {appliedPromoCode ? (
                      <button
                        type="button"
                        onClick={handleRemovePromo}
                        className="px-3 h-9 rounded-lg border border-white/15 text-xs font-medium text-zinc-300 hover:bg-white/10 hover:text-white"
                      >
                        Remove
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleApplyPromo}
                        disabled={validatingPromo || !promoCodeInput.trim()}
                        className="px-3 h-9 rounded-lg bg-white text-black text-xs font-semibold hover:bg-zinc-200 disabled:opacity-50"
                      >
                        {validatingPromo ? "..." : "Apply"}
                      </button>
                    )}
                  </div>
                  {promoMessage && (
                    <p
                      className={`text-[11px] ${
                        appliedPromoCode ? "text-emerald-400" : "text-red-400"
                      }`}
                    >
                      {promoMessage}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Optional EventShield Cover (shown only when API returns offers) */}
            {insuranceOffers.length > 0 && (
              <div className="mt-3 space-y-2">
                {insuranceOffers.map((offer) => {
                  const isSelected = selectedOfferId === offer.product_id;
                  return (
                    <div
                      key={offer.product_id}
                      className="rounded-xl border border-white/15 bg-white/[0.02] p-2.5 text-xs"
                    >
                      <label className="flex items-center justify-between gap-2 cursor-pointer">
                        <span className="flex items-center gap-1.5 font-medium text-zinc-200">
                          <Shield className="w-3.5 h-3.5 text-zinc-400" />
                          <span>{offer.name}</span>
                        </span>
                        <span className="flex items-center gap-2">
                          <span className="text-zinc-300 font-semibold">
                            +{formatCurrency(offer.premium)}
                          </span>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={(e) => {
                              setSelectedOfferId(
                                e.target.checked ? offer.product_id : null
                              );
                              setInsuranceConsent(false);
                            }}
                          />
                        </span>
                      </label>

                      {isSelected && (
                        <div className="mt-2.5 pt-2 border-t border-white/10 space-y-2 max-h-44 overflow-y-auto pr-1">
                          {offer.required_fields.map((field) => (
                            <input
                              key={field}
                              type={field === "date_of_birth" ? "date" : "text"}
                              placeholder={
                                field === "date_of_birth"
                                  ? "YYYY-MM-DD"
                                  : formatFieldLabel(field)
                              }
                              value={insuranceDetails[field] ?? ""}
                              onChange={(e) =>
                                setInsuranceDetails((prev) => ({
                                  ...prev,
                                  [field]: e.target.value,
                                }))
                              }
                              className="w-full h-8 rounded-md border border-white/15 bg-black/40 px-2.5 text-xs text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none"
                            />
                          ))}
                          <label className="flex items-start gap-2 text-[11px] text-zinc-400 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={insuranceConsent}
                              onChange={(e) => setInsuranceConsent(e.target.checked)}
                              className="mt-0.5"
                            />
                            <span>{offer.consent}</span>
                          </label>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Errors & Status */}
            {error && (
              <div
                role="alert"
                className="mt-3 rounded-lg bg-red-500/10 border border-red-500/25 px-3 py-2 text-xs text-red-300 space-y-1.5"
              >
                <p>{error}</p>
                {needsAuth && (
                  <Link
                    href={loginHref}
                    className="inline-block font-semibold underline underline-offset-2 text-white"
                  >
                    Sign in to continue →
                  </Link>
                )}
              </div>
            )}

            {statusMessage && !error && (
              <p
                role="status"
                className="mt-3 rounded-lg bg-white/[0.06] border border-white/10 px-3 py-2 text-xs text-zinc-300 text-center"
              >
                {statusMessage}
              </p>
            )}

            {/* Pay CTA */}
            <button
              type="button"
              onClick={buyTicket}
              disabled={isProcessing || totalQuantity <= 0}
              className="mt-5 w-full h-11 rounded-xl bg-white hover:bg-zinc-200 text-black text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isProcessing && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {isProcessing
                  ? "Processing..."
                  : `Pay ${formatCurrency(previewAmount)}`}
              </span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
