"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/lib/auth-context";

export function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const link = (href: string) =>
    `transition-colors hover:text-rubber ${
      pathname === href || pathname.startsWith(`${href}/`)
        ? "text-rubber"
        : "text-steel"
    }`;
  return (
    <header className="sticky top-0 z-30 border-b border-rubber/10 bg-chalk/85 text-rubber backdrop-blur-xl">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex min-h-[72px] max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-8"
      >
        <Link href="/" aria-label="Trainrr home" className="text-xl">
          <Logo markClassName="h-10 w-10" />
        </Link>
        <div className="flex items-center gap-4 text-sm font-semibold sm:gap-7">
          <Link href="/trainers" className={link("/trainers")}>
            Find trainers
          </Link>
          <Link
            href="/how-it-works"
            className={`hidden md:block ${link("/how-it-works")}`}
          >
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
                className="rounded-xl bg-rubber px-4 py-2.5 font-bold text-chalk transition-colors hover:bg-black"
              >
                Dashboard
              </Link>
              <button
                onClick={logout}
                className="text-steel hover:text-rubber"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/onboarding"
                className={`hidden sm:block ${link("/onboarding")}`}
              >
                Become a trainer
              </Link>
              <Link
                href="/login"
                className="rounded-xl bg-rubber px-4 py-2.5 font-bold text-chalk transition-colors hover:bg-black"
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
