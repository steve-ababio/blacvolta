import type { Metadata } from "next";
import LoginClient from "./components/login-client";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your BlacVolta account.",
};

export default function LoginPage() {
  return <LoginClient />;
}
