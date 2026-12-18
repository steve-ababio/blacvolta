'use client'
import PulseLoader from "@/app/components/pulseloader/pulseloader";
import { formatDateTime, isNumber } from "@/app/utils/utils";
import { VscDebugDisconnect } from "react-icons/vsc";
import useSWR from "swr";
import EventHeader from "../header/header";
import EventImage from "../eventimage/eventimage";
import EventDetails from "../event-details/event-details";
import EventDetailFooter from "../eventdetailsfooter/eventdetailsfooter";
import { HeroEntrance, HeroItem, ScrollReveal } from "@/app/components/motion/scroll-reveal";

const fetcher = (url:string) => fetch(url).then(res => res.json());
export default function EventContent({id}:{id:string}){
    const endpoint = isNumber(id)
          ? `https://api.blacvolta.com/api/events/${id}`
          : `https://api.blacvolta.com/api/events/ref/${id}`;
    const {data,error,isLoading} = useSWR(endpoint,fetcher);
    if (error) {
      return(
          <div className="flex justify-center items-center">
              <VscDebugDisconnect size={40} color="white"/>
              <div className="text-red-600 font-[25px]">Failed to load</div>
          </div>
      )
    }
    if(isLoading)  
      return(
       <div className="h-screen w-full flex items-center justify-center"><PulseLoader /></div>
      )
    const event = data.data;
    const eventdate = new Date(event.start_date).toDateString();
    const time = formatDateTime(event.start_date,event.timezone);
    const numericEventId = String(event.template_id ?? event.parentId ?? event.id);
    const checkoutEventId = String(event.is_virtual_instance ? event.event_ref : event.id);
    const organizerName = event.creator
      ? [event.creator.first_name, event.creator.last_name]
          .filter(Boolean)
          .join(" ")
          .trim()
      : "";

    return (
      <main className="bg-transparent text-white min-h-dvh pb-16">
        <EventHeader
          EventName={event.title ?? ""}
          category={event.category || event.event_type_category}
          ticketType={event.ticket_type}
        />

        <div className="w-full max-w-6xl mx-auto sm:px-6 lg:px-8 sm:pt-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 lg:gap-10 lg:items-start">
            {/* Left Sticky Poster Showcase on Desktop */}
            <div className="relative z-10 lg:col-span-5 lg:sticky lg:top-8">
              <HeroEntrance>
                <HeroItem variant="zoom" duration={0.9}>
                  <EventImage
                    flyerImagePath={event.featured_image_url}
                    title={event.title}
                  />
                </HeroItem>
              </HeroEntrance>
            </div>

            {/* Right Editorial Details, Tickets & Map */}
            <div className="lg:col-span-7 px-4 sm:px-0 pt-6 lg:pt-0 space-y-6">
              <HeroEntrance>
                <HeroItem variant="clipUp" className="hidden sm:block space-y-3 text-left">
                  <h1 className="text-white font-bold font-kamerik text-3xl lg:text-4xl leading-tight tracking-tight">
                    {event.title}
                  </h1>
                  {organizerName && (
                    <p className="inline-flex items-center gap-2 rounded-full bg-[#1c1c21] px-3.5 py-1.5 text-xs font-medium text-zinc-300">
                      <span className="text-zinc-400">Hosted by</span>
                      <span className="font-semibold text-white">
                        {organizerName}
                      </span>
                    </p>
                  )}
                </HeroItem>
              </HeroEntrance>

              <ScrollReveal variant="rise" delay={0.08}>
                <EventDetails
                  eventDate={eventdate}
                  venue={event.venue ?? event.location_string ?? ""}
                  eventTime={time ?? ""}
                  ticketLink={event.external_url ?? ""}
                  mapUrl={event.google_maps_link}
                />
              </ScrollReveal>

              <ScrollReveal variant="fadeOnly" delay={0.12}>
                <EventDetailFooter
                  id={numericEventId}
                  checkoutEventId={checkoutEventId}
                  isVirtualInstance={Boolean(event.is_virtual_instance)}
                  description={event.description ?? ""}
                  flyerImagePath={event.featured_image_url}
                  eventDate={eventdate}
                  eventName={event.title}
                  eventTime={time}
                  venue={event.venue ?? event.location_string ?? ""}
                  phonenumber={event.contact_phone!}
                  lat={event.location?.latitude}
                  long={event.location?.longitude}
                  mapUrl={event.google_maps_link}
                  externalUrl={event.external_url}
                  tickets={event.tickets ?? []}
                  ticketType={event.ticket_type}
                  eventRef={event.event_ref}
                />
              </ScrollReveal>
            </div>
          </div>
        </div>
      </main>
    );
}