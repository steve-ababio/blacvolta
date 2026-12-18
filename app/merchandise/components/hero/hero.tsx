// components/Hero.tsx
import NavBar from '@/app/components/navbar/navbar';
import { HeroEntrance, HeroItem } from '@/app/components/motion/scroll-reveal';

export default function Hero() {
  return (
    <>
      <NavBar />
      <div className="relative z-10 font-kamerik h-screen w-full bg-cover bg-center flex flex-col justify-between p-6 merch-hero overflow-hidden">
        {/* Overlay to darken image slightly */}
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative z-10 flex justify-center items-center h-full  w-full">
          <HeroEntrance className='z-50 text-white text-center'>
            <HeroItem variant="cinematic" duration={0.95}>
              <h1 className=' text-5xl md:text-6xl font-semibold md:font-bold lg:text-8xl w-full'>
                BV MERCH
              </h1>
            </HeroItem>
            <HeroItem variant="clipUp" duration={0.85}>
              <h2 className='text-base font-medium '>BV Merch - Culture. Identity. Fashion</h2>
            </HeroItem>
          </HeroEntrance>
        </div>
      </div>
    </>
  );
}