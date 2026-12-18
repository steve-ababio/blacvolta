import type { Metadata } from "next";
import {PrimeReactProvider} from "primereact/api";
import { Analytics } from "@vercel/analytics/react";
import localFont from "next/font/local";
import {APIProvider} from '@vis.gl/react-google-maps';
import "./globals.css";
import AmplitudeContextProvider from "@/app/providers/amplitude";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { CartProvider } from "./context/cart-context";
import { AuthProvider } from "./context/auth-context";
import { MotionProvider } from "./components/motion/scroll-reveal";

const asap = localFont({
  src: "../public/fonts/asap-latin.woff2",
  weight: "400 600",
  variable: "--font-asap",
});
const ibmsans = localFont({
  src: "../public/fonts/ibm-plex-sans-latin.woff2",
  weight: "400 500",
  variable: "--font-ibmsans",
});
const poppins = localFont({
  src: [
    { path: "../public/fonts/poppins-latin-400.woff2", weight: "400" },
    { path: "../public/fonts/poppins-latin-600.woff2", weight: "600" },
  ],
  variable: "--font-poppins",
});

const kamericbook = localFont({
  src:[
    {path:"../public/fonts/kamerikcyrillicbook.ttf",weight:"400"},
    {path:"../public/fonts/kamerikcyrillicbold.ttf",weight:"700"},
    {path:"../public/fonts/kamerikcyrillicheavy.ttf",weight:"900"}
  ],
  variable:"--font-kamerik"
});

const futura = localFont({
  src:[
    {path:"../public/fonts/futuramedium.ttf",weight:"600"},
    {path:"../public/fonts/futurabold.ttf",weight:"900"},
  ],
  variable:"--font-futura"
});

export const metadata: Metadata = {
  // metadataBase:new URL("https://www.blacvolta.com"),
  title: {
    default:"Blacvolta",
    template:`%s | Blacvolta`
  },
  description: "BlacVolta is an African media and technology company based in Accra, Ghana, covering entertainment, lifestyle, corporate affairs, hospitality, nightlife and the creative economy. Through digital media, original storytelling, podcasts and digital marketing services, we connect audiences, creators and brands. Through its vision for the creative economy, we build infrastructure through ticketing, commerce and lifestyle payments on the BlacVolta Appp and BlacVolta Visa Card. Our ecosystem also includes Entertainment Week Ghana, a summit connecting the creative economy with business, technology and capital.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" imageSrcSet="/assets/images/bgmobile.webp" media="(max-width:640px)" as="image"/>
        <link rel="preload" imageSrcSet="/assets/images/bgtablet.webp" media="((min-width:640.1px) and (max-width:768px)" as="image"/>
        <link rel="preload" imageSrcSet="/assets/images/bgminidesktop.webp" media="(min-width:768.1px) and (max-width:1280px)" as="image"/>
        <link rel="preload" imageSrcSet="/assets/images/bg.webp" media="(min-width:1280.1px)" as="image"/>
        <script src={`https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_MAPS_API_KEY}&libraries=places&callback=initMap`} async></script>
        <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2651451908350497" crossOrigin="anonymous"></script>
        <noscript>
          Sorry! Your need to enable JavaScript to use this app.!
        </noscript>  
      </head>
      <body className={` ${asap.variable} ${poppins.variable} ${futura.variable} ${ibmsans.variable} ${kamericbook.variable} bg-[#050507]`}>
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(rgba(255,255,255,0.075)_1px,transparent_1px)] bg-[size:22px_22px] [mask-image:radial-gradient(ellipse_at_50%_40%,black_50%,rgba(0,0,0,0.45)_85%,rgba(0,0,0,0.15)_100%)]"
        />
        <div className="relative z-10">
        <PrimeReactProvider>
          <AmplitudeContextProvider>
           <AuthProvider>
            <CartProvider>
              <MotionProvider>
                {children}
              </MotionProvider>
             </CartProvider>
           </AuthProvider>
              <Analytics />
              <SpeedInsights/>
            
          </AmplitudeContextProvider>
        </PrimeReactProvider>
        </div>
      </body>
    </html>
  );
}
