import type { Metadata } from "next";
import MyTicketsClient from "./components/my-tickets-client";
import NavBar from "../components/navbar/navbar";
import Footer from "../components/footer/footer";

export const metadata: Metadata = {
  title: "My Tickets",
  description: "View all your BlacVolta event tickets and entry QR codes.",
};

export default function MyTicketsPage() {
  return(
    <main className="min-h-screen">
      <NavBar />
      <MyTicketsClient />
      <Footer />
    </main>
  )
}
