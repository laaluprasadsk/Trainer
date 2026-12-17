"use client";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/lib/auth-context";
export function Navbar() {
  const { user, logout } = useAuth();
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 text-slate-900 backdrop-blur-xl">
      <nav
        aria-label="Main navigation"
        className="max-w-7xl mx-auto px-4 sm:px-8 min-h-20 flex flex-wrap items-center justify-between gap-3 py-4"
      >
        <Link href="/" aria-label="Trainrr home" className="text-xl">
          <Logo markClassName="h-10 w-10" />
        </Link>
        <div className="flex flex-wrap items-center gap-3 sm:gap-6 text-sm font-semibold">
          <Link href="/trainers">Find trainers</Link>
          <Link href="/how-it-works" className="hidden md:block">
            How it works
          </Link>
          {user ? (
            <>
              <Link
                href={
                  user.role === "ADMIN"
                    ? "/admin"
                    : user.role === "TRAINER"
                      ? "/dashboard"
                      : "/bookings"
                }
              >
                My dashboard
              </Link>
              <button onClick={logout} className="text-slate-500">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/onboarding" className="hidden sm:block">
                Become a trainer
              </Link>
              <Link
                href="/login"
                className="rounded-xl bg-[#1e2421] px-4 py-2.5 font-bold text-white hover:bg-black"
              >
                Sign in
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
