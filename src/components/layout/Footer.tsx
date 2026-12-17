import Link from "next/link";
import { Logo } from "@/components/Logo";

const LINKS = [
  ["/trainers", "Find trainers"],
  ["/how-it-works", "How it works"],
  ["/about", "About"],
  ["/register?role=trainer", "Become a trainer"],
  ["/contact", "Contact"],
  ["/terms", "Terms"],
  ["/privacy", "Privacy"],
  ["/cancellation-refunds", "Cancellation & refunds"],
] as const;

export function Footer() {
  return (
    <footer className="border-t border-rubber/10 px-4 py-12 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
        <Logo className="text-lg" markClassName="h-8 w-8" />
        <nav
          aria-label="Footer"
          className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-steel"
        >
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} className="hover:text-rubber">
              {label}
            </Link>
          ))}
        </nav>
        <p className="text-sm text-steel">© 2026 Trainrr</p>
      </div>
    </footer>
  );
}
