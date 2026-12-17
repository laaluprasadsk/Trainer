import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "Find a verified trainer, request a slot, pay once they accept and start with a one-time session code.",
};

const CLIENT_STEPS = [
  {
    title: "Pick your coach",
    body: "Filter by area, goal, training method and price. Every trainer you see has had their certificates and ID checked by our team.",
  },
  {
    title: "Request a real slot",
    body: "You only see times the trainer has actually opened. Send a request with your area; once the trainer accepts, pay securely through Razorpay and the slot is yours.",
  },
  {
    title: "Share your code at the door",
    body: "You get a 4-digit session code. The trainer can only start the session once you share it, so you only pay for sessions that happen.",
  },
  {
    title: "Review after training",
    body: "Once the session is done, rate your trainer. Honest reviews keep the bar high for everyone.",
  },
];

const TRAINER_STEPS = [
  {
    title: "Apply with your documents",
    body: "Create a trainer account and upload your certificates and a government ID.",
  },
  {
    title: "Get approved",
    body: "Our team reviews every application, usually within 24 to 48 hours.",
  },
  {
    title: "Open your hours",
    body: "Publish the slots you want to coach. Clients request them, you see how far away they are and accept the ones that work, then you get paid for every completed session.",
  },
];

const PLATES = [
  "bg-plate-red",
  "bg-plate-blue",
  "bg-plate-yellow",
  "bg-plate-green",
];

function Steps({
  steps,
  dark = false,
}: {
  steps: { title: string; body: string }[];
  dark?: boolean;
}) {
  return (
    <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map((s, i) => (
        <li
          key={s.title}
          className={`relative overflow-hidden rounded-3xl p-6 ${
            dark ? "bg-chalk/[0.06] ring-1 ring-chalk/10" : "bg-white ring-1 ring-rubber/10"
          }`}
        >
          <span
            aria-hidden
            className={`grid h-12 w-12 place-items-center rounded-full font-display text-2xl font-black ${PLATES[i % 4]} ${
              PLATES[i % 4] === "bg-plate-yellow" ? "text-rubber" : "text-white"
            }`}
          >
            {i + 1}
          </span>
          <h3 className="mt-5 text-lg font-bold">{s.title}</h3>
          <p
            className={`mt-2 text-sm leading-relaxed ${dark ? "text-chalk/65" : "text-steel"}`}
          >
            {s.body}
          </p>
        </li>
      ))}
    </ol>
  );
}

export default function Page() {
  return (
    <>
      <Navbar />
      <main>
        <section className="mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-8 sm:pt-20">
          <h1 className="max-w-4xl text-[clamp(3rem,8vw,6.5rem)]">
            From search to first rep in four steps.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-steel">
            Trainrr is built so you can trust who walks through your door and
            only pay for sessions that actually happen.
          </p>
        </section>
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-8">
          <h2 className="mb-6 text-3xl">For clients</h2>
          <Steps steps={CLIENT_STEPS} />
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl bg-chalk-deep p-6">
              <h3 className="text-lg font-bold">Change of plans?</h3>
              <p className="mt-2 text-sm leading-relaxed text-steel">
                Cancel a confirmed session at least 24 hours before it starts
                and your payment goes into refund review.{" "}
                <Link href="/cancellation-refunds" className="font-semibold text-rubber underline">
                  Read the refund policy
                </Link>
              </p>
            </div>
            <div className="rounded-3xl bg-chalk-deep p-6">
              <h3 className="text-lg font-bold">Times are in IST</h3>
              <p className="mt-2 text-sm leading-relaxed text-steel">
                Every slot is shown in India time, so what you book is what
                the trainer sees.
              </p>
            </div>
          </div>
          <Link href="/trainers" className="button mt-8">
            Find your trainer
          </Link>
        </section>
        <section className="bg-rubber px-4 py-20 text-chalk sm:px-8">
          <div className="mx-auto max-w-7xl">
            <h2 className="mb-6 text-3xl">For trainers</h2>
            <Steps steps={TRAINER_STEPS} dark />
            <Link
              href="/register?role=trainer"
              className="mt-8 inline-flex rounded-xl bg-bolt px-5 py-3 text-sm font-bold text-rubber transition-colors hover:bg-white"
            >
              Apply as a trainer
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
