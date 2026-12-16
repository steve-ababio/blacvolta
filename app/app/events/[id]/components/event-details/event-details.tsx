'use client'
import { motion } from "framer-motion";
import { Calendar, Clock, MapPin, TicketIcon } from "lucide-react";
import Link from "next/link";

interface DetailItemProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  bgClass: string;
  waveVariant?: 0 | 1 | 2 | 3;
  href?: string;
  delay?: number;
  className?: string;
}

interface EventDetailsProps {
  eventDate: string;
  eventTime: string;
  venue: string;
  ticketLink: string;
  mapUrl?: string | null;
}

function CardWavePattern({ variant = 0 }: { variant?: 0 | 1 | 2 | 3 }) {
  const flipClass =
    variant === 1
      ? "-scale-x-100"
      : variant === 2
      ? "-scale-y-100"
      : variant === 3
      ? "scale-x-[-1] scale-y-[-1]"
      : "";

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 180"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-0 h-full w-full ${flipClass}`}
    >
      <path
        d="M250,180 C285,142 330,148 365,105 C382,84 392,78 400,82 L400,180 Z"
        fill="rgba(255, 255, 255, 0.16)"
      />
      <path
        d="M210,180 C262,135 318,144 362,92 C380,71 392,62 400,66"
        fill="none"
        stroke="rgba(255, 255, 255, 0.22)"
        strokeWidth="1"
      />
    </svg>
  );
}

const DetailItem = ({
  icon,
  label,
  value,
  bgClass,
  waveVariant = 0,
  href,
  delay = 0,
  className = "",
}: DetailItemProps) => {
  const linkHref =
    href && (href.startsWith("https") || href.startsWith("http"))
      ? href
      : value.startsWith("https") || value.startsWith("http")
      ? value
      : null;

  const cardInner = (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay }}
      className={`group relative flex h-full min-h-[126px] sm:min-h-[144px] flex-col justify-between overflow-hidden rounded-[20px] sm:rounded-[24px] p-4 sm:p-5 transition-transform duration-200 hover:-translate-y-0.5 ${bgClass}`}
    >
      <CardWavePattern variant={waveVariant} />

      {/* Top Row: Bare Left Icon */}
      <div className="relative z-10 flex items-start justify-between">
        <div className="pt-0.5 text-neutral-900/80">{icon}</div>
      </div>

      {/* Bottom Row: Bold Heading + Muted Subtitle Value */}
      <div className="relative z-10 mt-4 sm:mt-6 min-w-0 text-left">
        <p className="text-base sm:text-[18px] font-semibold leading-tight text-neutral-900">
          {label}
        </p>
        <p className="mt-1 text-xs sm:text-[13px] font-medium leading-snug text-neutral-800/85 break-words">
          {value || "TBA"}
        </p>
      </div>
    </motion.div>
  );

  if (linkHref) {
    return (
      <Link
        href={linkHref}
        target="_blank"
        rel="noopener noreferrer"
        className={`block ${className}`}
      >
        {cardInner}
      </Link>
    );
  }

  return <div className={className}>{cardInner}</div>;
};

function validateDate(date: Date) {
  return date instanceof Date && isFinite(date.getTime());
}

const EventDetails = ({
  eventDate,
  eventTime,
  venue,
  ticketLink,
  mapUrl,
}: EventDetailsProps) => {
  const isValidateDate = validateDate(new Date(eventDate));

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-3.5">
      <DetailItem
        icon={<Calendar className="h-6 w-6" strokeWidth={1.6} />}
        label="Date"
        value={isValidateDate ? eventDate : ""}
        bgClass="bg-[#DFD4BE]"
        waveVariant={0}
        delay={0.1}
      />
      <DetailItem
        icon={<Clock className="h-6 w-6" strokeWidth={1.6} />}
        label="Time"
        value={eventTime ?? ""}
        bgClass="bg-[#C9D7BD]"
        waveVariant={1}
        delay={0.15}
      />
      <DetailItem
        icon={<MapPin className="h-6 w-6" strokeWidth={1.6} />}
        label="Location"
        value={venue ?? ""}
        href={mapUrl || undefined}
        bgClass="bg-[#B9CDE0]"
        waveVariant={2}
        delay={0.2}
        className={!ticketLink ? "col-span-2" : ""}
      />
      {ticketLink && (
        <DetailItem
          icon={<TicketIcon className="h-6 w-6" strokeWidth={1.6} />}
          label="Ticket Link"
          value={ticketLink}
          bgClass="bg-[#E3CCC6]"
          waveVariant={3}
          delay={0.25}
        />
      )}
    </div>
  );
};

export default EventDetails;
