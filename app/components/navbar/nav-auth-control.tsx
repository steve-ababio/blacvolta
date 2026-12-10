"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LogOut, User,Ticket } from "lucide-react";
import { useAuth } from "@/app/context/auth-context";

export default function NavAuthControl() {
  const { isAuthenticated, isAuthReady, user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  if (!isAuthReady) {
    return <div className="w-10 h-9" aria-hidden="true" />;
  }

  if (!isAuthenticated) {
    return (
      <Link
        href="/login"
        className="inline-flex items-center justify-center rounded-full bg-white text-black hover:bg-zinc-200 px-4 py-1.5 xl:px-5 xl:py-2 text-xs font-kamerik font-semibold transition-colors duration-200 whitespace-nowrap"
      >
        Login
      </Link>
    );
  }

  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim() ||
    user?.name;
  const displayName = fullName || user?.email || "Signed in";

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-label="Account menu"
        aria-expanded={menuOpen}
        className="relative p-2 rounded-full text-white hover:bg-white/10 transition-colors duration-200 font-kamerik"
      >
        <User className="w-6 h-6 text-white" />
      </button>

      {menuOpen && (
        <div className="absolute right-0 mt-2 w-52 rounded-xl bg-[#0d0d0f] shadow-2xl py-2 z-[120]">
          <div className="px-3.5 py-2">
            <p
              className={`text-sm font-medium text-white truncate ${
                fullName ? "capitalize" : ""
              }`}
            >
              {displayName}
            </p>
            {fullName && user?.email && (
              <p className="text-sm text-zinc-400 truncate mt-0.5">
                {user.email}
              </p>
            )}
          </div>
          <Link
            href="/my-tickets"
            onClick={() => setMenuOpen(false)}
            className="w-full px-3.5 py-2 text-left text-sm text-white hover:text-white hover:bg-white/5 flex items-center gap-2 transition-colors"
          >
            <Ticket className="w-4 h-4" />
            <span>Tickets</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              logout();
            }}
            className="w-full px-3.5 py-2 text-left text-sm text-white hover:text-white hover:bg-white/5 flex items-center gap-2 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>
        </div>
      )}
    </div>
  );
}
