import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "About",
  description:
    "Trainrr connects people in Bengaluru with verified personal trainers, booked around real life.",
};

const BELIEFS = [
  {
    plate: "bg-plate-red",
    title: "Checked, not claimed",
    body: "Anyone can call themselves a coach. We check certificates and ID before a trainer can take a single booking.",
  },
  {
    plate: "bg-plate-blue",
    title: "Fair for trainers",
    body: "Trainers coach on their own hours and get paid for every completed session, without chasing clients for money.",
  },
  {
    plate: "bg-plate-yellow",
    title: "Pay for what happens",
    body: "A session only starts when you share your code. No-shows and surprises are on us to sort out, not you.",
  },
];

export default function Page() {
  return (
    <>
      <Navbar />
      <main>
        <section className="mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-8 sm:pt-20">
          <h1 className="max-w-4xl text-[clamp(3rem,8vw,6.5rem)]">
            Training that fits real life.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-steel">
            Trainrr started on a gym floor in Bengaluru. Good trainers were
            hard to find, harder to trust, and clients kept paying for sessions
            that never happened. So we built a place where every coach is
            checked, every slot is real, and every session is paid fairly.
          </p>
        </section>
        <section className="mx-auto grid max-w-7xl gap-4 px-4 pb-20 sm:px-8 md:grid-cols-3">
          {BELIEFS.map((b) => (
            <div key={b.title} className="rounded-3xl bg-white p-7 ring-1 ring-rubber/10">
              <span aria-hidden className={`block h-10 w-10 rounded-full ${b.plate}`} />
              <h2 className="mt-6 text-3xl">{b.title}</h2>
              <p className="mt-3 leading-relaxed text-steel">{b.body}</p>
            </div>
          ))}
        </section>
        <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-8">
          <div className="flex flex-col items-start gap-6 rounded-[32px] bg-rubber p-8 text-chalk sm:flex-row sm:items-center sm:justify-between sm:p-12">
            <h2 className="max-w-xl text-4xl uppercase sm:text-5xl">
              Ready when you are.
            </h2>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/trainers"
                className="rounded-xl bg-bolt px-5 py-3 text-sm font-bold text-rubber transition-colors hover:bg-white"
              >
                Find a trainer
              </Link>
              <Link
                href="/contact"
                className="rounded-xl px-5 py-3 text-sm font-bold text-chalk ring-1 ring-chalk/25 transition-colors hover:bg-chalk/10"
              >
                Talk to us
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
