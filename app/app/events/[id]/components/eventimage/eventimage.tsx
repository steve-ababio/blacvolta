'use client'
import Image from "next/image";
import { motion } from "framer-motion";
import Link from "next/link";
import { BiLeftArrowAlt } from "react-icons/bi";

interface EventDetailsProps {
  flyerImagePath: string;
  title: string;
}

const EventImage = ({ flyerImagePath, title }: EventDetailsProps) => {
  return (
    <div className="relative w-full overflow-hidden sm:overflow-visible">
      {/* Mobile hero flyer + gradient overlay */}
      <div className="relative h-[50vh] min-h-[420px] w-full overflow-hidden sm:hidden">
        <Link
          href="/?calendar=open#bv-calender"
          aria-label="Back to calendar"
          className="absolute top-3 left-3 z-[10000]"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black/50 backdrop-blur-md">
            <BiLeftArrowAlt color="white" size={26} />
          </div>
        </Link>

        <img
          src={flyerImagePath}
          alt={title}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#121215] via-[#121215]/55 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 z-10 px-5 pb-7">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="font-display text-3xl font-bold leading-tight text-white">
              {title}
            </h1>
          </motion.div>
        </div>
      </div>

      {/* Desktop borderless showcase card */}
      <div className="relative hidden sm:block aspect-[4/5] w-full overflow-hidden rounded-3xl bg-[#1b1b20] shadow-[0_28px_70px_rgba(0,0,0,0.65)]">
        <img
          src={flyerImagePath}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full scale-110 object-cover opacity-30 blur-2xl"
        />
        <Image
          priority
          src={flyerImagePath}
          fill
          sizes="(min-width: 1024px) 420px, 90vw"
          className="object-contain p-3"
          alt={title || "Event flyer"}
        />
      </div>
    </div>
  );
};

export default EventImage;
