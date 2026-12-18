import { HeroEntrance, HeroItem, ScrollParallax } from "@/app/components/motion/scroll-reveal";

export default function Hero(){
    return(
        <header className="relative z-10 h-screen flex justify-center items-center overflow-hidden">
            <ScrollParallax offset={45} scaleRange={[1.08, 1]} className="absolute inset-0">
                <img
                    src="/assets/images/bv-social/bv-social.jpg"
                    alt=""
                    className="w-full h-full object-cover"
                />
            </ScrollParallax>
            <div className="z-[50]">
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/40" />
                <HeroEntrance className="relative z-[1000] px-4">
                    <HeroItem variant="zoom" duration={0.95}>
                        <h1 className="text-4xl sm:text-5xl lg:text-8xl font-bold tracking-tight text-[white] leading-[1.1]">
                        <img
                            src="/assets/images/bv-social/bv-social-logo.png"
                            alt=""
                            className="max-w-[800px] w-full h-full object-cover"
                        />
                        </h1>
                    </HeroItem>
                </HeroEntrance>
            </div>
      </header>

    )
}