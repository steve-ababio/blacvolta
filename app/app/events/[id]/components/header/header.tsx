import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface EventHeaderProps {
  EventName: string;
  category?: string;
  ticketType?: string;
}

export default function EventHeader({
  EventName,
  category,
  ticketType,
}: EventHeaderProps) {
  return (
    <nav className="hidden sm:flex items-center justify-between gap-4 max-w-6xl mx-auto px-6 lg:px-8 pt-6 pb-4">
      <Link
        href="/?calendar=open#bv-calender"
        aria-label={`Back to calendar from ${EventName || "event"}`}
        className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] hover:bg-white/[0.12] px-4 py-2 text-sm font-medium text-zinc-200 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to calendar</span>
      </Link>

      <div className="flex items-center gap-2">
        {category && (
          <span className="rounded-full bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium text-zinc-300">
            {category}
          </span>
        )}
        {ticketType && (
          <span className="rounded-full bg-blacvolta-gold/15 px-3.5 py-1.5 text-xs font-semibold text-blacvolta-gold">
            {ticketType}
          </span>
        )}
      </div>
    </nav>
  );
}