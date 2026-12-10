import type { Metadata } from "next";
import MyTicketsClient from "./components/my-tickets-client";

export const metadata: Metadata = {
  title: "My Tickets",
  description: "View all your BlacVolta event tickets and entry QR codes.",
};

export default function MyTicketsPage() {
  return <MyTicketsClient />;
}
