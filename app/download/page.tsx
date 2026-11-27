'use client'
import NavBar from "../components/navbar/navbar";
import Footer from "../components/footer/footer";
import { StoreButton } from "./components/store-buttons/store-buttons";
import Image from "next/image";
import { useEffect } from "react";
import { openApp } from "../utils/utils";
import { Download as DownloadIcon } from "lucide-react";
import { FILE_BASE_URL } from "../constants";

// TODO: Replace with the actual Blacvolta Check-in app file download link
const CHECKIN_APP_DOWNLOAD_URL = `${FILE_BASE_URL}/blacvolta-checkin.apk`;

export default function Download() {
  return (
    <main className="relative min-h-screen gradient-hero overflow-hidden">
      <NavBar />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] gradient-glow animate-pulse-glow pointer-events-none" />
      <div className="md:flex justify-between items-center">
        <div className="grow justify-center hidden md:flex">
          <div className="w-[30rem] h-[550px]">
            <img className="w-full h-full object-contain" src='/assets/images/bv-tickets/iphone-ticket-1.png' alt="An iphone with the blacvolta app"  />
          </div>
        </div>
        <div className="relative grow-[5] z-10 flex flex-col items-center justify-center min-h-screen px-6 md:px-2  py-12">
          <div className="mb-8 p-5 rounded-xl bg-black/60 border border-border/50">
            <Image alt="Blacvolta logo" className="aspect-[4/3] object-contain xl:h-auto xl:w-auto" width={60} height={60} src="/assets/images/logo.png" priority />
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white text-center mb-4 tracking-tight">
            Download Our App
          </h1>
          <p className="text-lg md:text-xl text-gray-200 text-center max-w-md mb-12">
            Experience the Blacvolta lifestyle app. Available now on iOS and Android.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <StoreButton store="apple" href="https://apps.apple.com/in/app/blacvolta/id6745515524" />
            <StoreButton store="google" href="https://play.google.com/store/apps/details?id=com.blacvolta.app&pcampaignid=web_share" />
          </div>
          <div className="mt-6">
            <a
              href={CHECKIN_APP_DOWNLOAD_URL}
              download
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center justify-center gap-3 px-8 py-3.5 underline  text-foreground font-semibold text-white"
            >
              <DownloadIcon className="w-5 h-5 text-white group-hover:text-primary transition-colors duration-300" aria-hidden="true" />
              <span>Get the blacvolta ticket checkin app</span>
            </a>
          </div>
          <p className="mt-16 text-sm text-gray-300">
            Free download • No credit card required
          </p>
        </div>
      </div>
      <Footer />
    </main>
  )
}
