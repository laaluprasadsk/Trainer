import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="mx-auto flex min-h-[60vh] max-w-7xl flex-col justify-center px-4 py-20 sm:px-8">
        <p
          aria-hidden
          className="font-display text-[clamp(7rem,22vw,16rem)] font-black leading-none text-rubber/10"
        >
          404
        </p>
        <h1 className="-mt-6 text-[clamp(2.5rem,6vw,4.5rem)]">
          This page skipped leg day.
        </h1>
        <p className="mt-4 max-w-lg text-lg text-steel">
          The address may be wrong, or the page has moved. Head home or find a
          trainer instead.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="button">
            Go home
          </Link>
          <Link href="/trainers" className="nav-pill">
            Find trainers
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
