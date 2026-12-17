import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { currentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Become a trainer",
  description:
    "Coach on your own hours in Bengaluru. Get verified once and get paid for every completed session.",
};

const STEPS = [
  {
    plate: "bg-plate-red text-white",
    title: "Create your trainer account",
    body: "Sign up and choose “Offer personal training”.",
  },
  {
    plate: "bg-plate-blue text-white",
    title: "Upload certificates and ID",
    body: "Add your experience, training methods, base area and documents. We review within 24 to 48 hours.",
  },
  {
    plate: "bg-plate-yellow text-rubber",
    title: "Open your hours and get booked",
    body: "Once approved, publish your slots. Clients book and pay up front, and you get paid for every completed session.",
  },
];

const PERKS = [
  { title: "Paid up front", body: "Clients pay when they book, so you never chase money." },
  { title: "Your hours only", body: "Open the slots that suit you. Close them when life gets busy." },
  { title: "Session codes", body: "Every session starts with the client's code, so attendance is never in doubt." },
  { title: "A verified badge", body: "Approved trainers stand out to clients looking for someone they can trust." },
];

export default async function Page() {
  const user = await currentUser();
  if (user?.role === "TRAINER") redirect("/dashboard/profile");
  return (
    <>
      <Navbar />
      <main>
        <section className="mx-auto grid max-w-7xl gap-12 px-4 pb-20 pt-14 sm:px-8 sm:pt-20 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <h1 className="text-[clamp(3rem,8vw,6.5rem)]">
              Coach on your hours. Get paid for every session.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-steel">
              Trainrr brings clients to verified trainers in Bengaluru. You
              choose when you coach. We handle bookings, payments and reminders.
            </p>
            <Link className="button mt-8 px-6 py-4 text-base" href="/register?role=trainer">
              Create trainer account
            </Link>
          </div>
          <ol className="space-y-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-5 rounded-3xl bg-white p-6 ring-1 ring-rubber/10">
                <span
                  aria-hidden
                  className={`grid h-12 w-12 shrink-0 place-items-center rounded-full font-display text-2xl font-black ${s.plate}`}
                >
                  {i + 1}
                </span>
                <div>
                  <h2 className="text-2xl">{s.title}</h2>
                  <p className="mt-1 leading-relaxed text-steel">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <section className="bg-rubber px-4 py-20 text-chalk sm:px-8">
          <div className="mx-auto max-w-7xl">
            <h2 className="max-w-2xl text-4xl uppercase sm:text-5xl">
              What you get with Trainrr.
            </h2>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {PERKS.map((p) => (
                <li key={p.title} className="rounded-3xl bg-chalk/[0.06] p-6 ring-1 ring-chalk/10">
                  <h3 className="font-bold text-bolt">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-chalk/65">{p.body}</p>
                </li>
              ))}
            </ul>
            <p className="mt-8 max-w-xl text-sm text-chalk/60">
              Trainrr sets your payout per hour after approval. You can ask for
              a different payout anytime from your Earnings page.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
