import NavBar from "@/app/components/navbar/navbar";
import { HeroEntrance, HeroItem } from "@/app/components/motion/scroll-reveal";

export default function Home(){
    return(
        <>
            <NavBar />
            <section className={`relative z-10 h-dvh bg-mobile sm:bg-tablet md:bg-minidesktop xl:bg-desktop bg-center bg-cover flex flex-col justify-center overflow-hidden`}>
                <HeroEntrance className="flex flex-col justify-center items-center px-5" staggerDelay={0.14} delayChildren={0.1}>
                    <HeroItem variant="cinematic" duration={0.95}>
                        <h1 className={`text-[50px] sm:text-[70px] md:text-[90px] text-white font-futura font-semibold tracking-tight`}>BLACVOLTA</h1>
                    </HeroItem>
                    <HeroItem variant="clipUp" duration={0.85}>
                        <h2 className="text-center font-asap font-bold text-white text-[18px] md:text-[23px]">The Platform Behind Africa&apos;s Creative Economy</h2>
                    </HeroItem>
                </HeroEntrance>
            </section>
        </>
    )
}