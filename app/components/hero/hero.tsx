import Image from "next/image";
import Link from "next/link";
import { BiLeftArrowAlt } from "react-icons/bi";
import { HeroEntrance, HeroItem, ScrollParallax } from "@/app/components/motion/scroll-reveal";


export default function Hero({headertext}:{headertext:string}){
    return(
        <header className="
            flex items-center justify-center h-[50vh] overflow-hidden
            before:z-20 relative z-10 before:content['']
            before:block before:absolute before:inset-0
            before:bg-black/70"
        >
            <Link href="/" className="z-40 absolute top-5 left-10">
                <div className="mr-[20px]">
                    <BiLeftArrowAlt color="white" className="hover:scale-125 duration-300" size={50}  />
                </div>
            </Link>
            <ScrollParallax offset={35} scaleRange={[1.08, 1]} className="absolute inset-0 w-full h-full">
                <Image alt="" className="aspect-video object-cover w-full h-full" src="/assets/images/blogbg.jpg" width={1000} height={600}/>
            </ScrollParallax>
            <HeroEntrance className="relative z-30 px-4">
                <HeroItem variant="cinematic" duration={0.9}>
                    <h1 className="md:text-[80px] sm:text-[60px] text-[50px] text-white font-kamerik font-black text-center">{headertext}</h1>
                </HeroItem>
            </HeroEntrance>
        </header>
    )
}