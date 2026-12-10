'use client'
import { motion } from "framer-motion";
import { Calendar, Clock, MapPin, Ticket, Users, Music, TicketIcon } from "lucide-react";
import Link from "next/link";

interface DetailItemProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  href?: string;
  delay?: number;
}
interface EventDetailsProps {
  eventDate: string,
  eventTime: string,
  venue: string,
  ticketLink: string,
  mapUrl?: string | null
}
const DetailItem = ({ icon, label, value, href, delay = 0 }: DetailItemProps) => {
  const linkHref =
    href && (href.startsWith("https") || href.startsWith("http"))
      ? href
      : value.startsWith("https") || value.startsWith("http")
      ? value
      : null;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay }}
      className="flex items-start gap-4"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
        {icon}
      </div>
      <div>
        <p className="text-sm  text-muted-foreground">{label}</p>
        {linkHref ? (
          <Link
            className="underline hover:text-zinc-200 transition-colors"
            href={linkHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            {value}
          </Link>
        ) : (
          <p className="font-medium text-white">{value}</p>
        )}
      </div>
    </motion.div>
  );
};

function validateDate(date: Date) {
  return date instanceof Date && isFinite(date.getTime());
}
const EventDetails = ({ eventDate, eventTime, venue, ticketLink, mapUrl }: EventDetailsProps) => {
  const isValidateDate = validateDate(new Date(eventDate));
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className=" rounded-2xl py-6 px-3 sm:px-6 sm:border sm:border-slate-200"
    >
      <div className="space-y-5">
        <DetailItem
          icon={<Calendar className="h-5 w-5" />}
          label="Date"
          value={isValidateDate ? eventDate : ""}
          delay={0.3}
        />
        <DetailItem
          icon={<Clock className="h-5 w-5" />}
          label="Time"
          value={eventTime ?? ""}
          delay={0.4}
        />

        <DetailItem
          icon={<MapPin className="h-5 w-5" />}
          label="Location"
          value={venue ?? ""}
          href={mapUrl || undefined}
          delay={0.5}
        />
        {ticketLink && (
          <DetailItem
            icon={<TicketIcon className="h-5 w-5" />}
            label="Ticket Link"
            value={ticketLink}
            delay={0.5}
          />
        )}
      </div>
    </motion.div>
  );
};

export default EventDetails;
