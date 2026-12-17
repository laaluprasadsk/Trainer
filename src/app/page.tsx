"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MotionConfig, motion } from "motion/react";
import { Check, Mail, MessageCircle, Phone } from "lucide-react";
import { FeaturedTrainers } from "@/components/FeaturedTrainers";
import { Logo } from "@/components/Logo";
import { Navbar } from "@/components/layout/Navbar";
import { SERVICE_AREAS } from "@/lib/service-areas";
import {
  AreaTicker,
  Barbell,
  CountUp,
  DropHeadline,
  GrowBar,
  NightClock,
  StackCards,
  Tilt3D,
} from "@/components/landing/motion";
import { CERT_BONUS, MAX_CERT_BONUS, PRICE_TIERS } from "@/lib/pricing";

/**
 * Goals are colour-coded like competition bumper plates. The colour follows a
 * goal everywhere on the page, so it carries meaning rather than decoration.
 */
const GOALS = [
  { name: "Strength & Conditioning", plate: "bg-plate-red" },
  { name: "Hypertrophy", plate: "bg-plate-blue" },
  { name: "Fat Loss", plate: "bg-plate-yellow" },
  { name: "Calisthenics", plate: "bg-plate-green" },
  { name: "Yoga", plate: "bg-plate-white ring-1 ring-rubber/25" },
  { name: "Post-Rehab", plate: "bg-plate-grey" },
] as const;

const TIER_PLATES = [
  "bg-plate-red",
  "bg-plate-blue",
  "bg-plate-yellow",
  "bg-plate-green",
];

const shortArea = (a: string) => a.replace(", Bengaluru", "");

/** A stable 4-digit preview code for the chosen area and goal. */
function previewCode(seed: string) {
  let h = 7;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  return String(1000 + (h % 9000))
    .split("")
    .map(Number);
}

function Plate({ className }: { className: string }) {
  return (
    <span
      aria-hidden
      className={`inline-block h-3.5 w-3.5 shrink-0 rounded-full ${className}`}
    />
  );
}

/** One odometer wheel: the digit rolls into place on load and on every change. */
function Wheel({ digit, delay }: { digit: number; delay: number }) {
  return (
    <span className="relative inline-block h-[1em] w-[0.62em] overflow-hidden">
      <motion.span
        className="absolute inset-x-0 top-0 flex flex-col"
        initial={{ y: "0em" }}
        animate={{ y: `-${digit + 10}em` }}
        transition={{ duration: 1.1, delay, ease: [0.2, 0.8, 0.2, 1] }}
      >
        {Array.from({ length: 20 }, (_, i) => (
          <span key={i} className="block h-[1em] text-center leading-none">
            {i % 10}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

function SessionTicket({ area, goal }: { area: string; goal: string }) {
  const code = useMemo(() => previewCode(area + goal), [area, goal]);
  const plate = GOALS.find((g) => g.name === goal)?.plate ?? "bg-plate-grey";
  return (
    <div className="relative min-w-0 rounded-[28px] bg-rubber [transform-style:preserve-3d] p-7 text-chalk shadow-[0_30px_60px_-30px_rgba(30,36,33,0.6)] sm:p-9">
      {/* Ticket notches */}
      <span
        aria-hidden
        className="absolute -left-3 top-[58%] h-6 w-6 rounded-full bg-chalk"
      />
      <span
        aria-hidden
        className="absolute -right-3 top-[58%] h-6 w-6 rounded-full bg-chalk"
      />
      <p className="text-sm text-chalk/60">Your next session</p>
      <p className="mt-1 font-display text-4xl font-extrabold leading-none tracking-tight [transform:translateZ(36px)]">
        Tomorrow, 6:30 AM
      </p>
      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
        <div>
          <dt className="text-chalk/55">Where</dt>
          <dd className="mt-0.5 font-semibold">{shortArea(area)}</dd>
        </div>
        <div>
          <dt className="text-chalk/55">Length</dt>
          <dd className="mt-0.5 font-semibold">60 minutes</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-chalk/55">Focus</dt>
          <dd className="mt-0.5 flex items-center gap-2 font-semibold">
            <Plate className={plate} />
            {goal}
          </dd>
        </div>
      </dl>
      <div
        aria-hidden
        className="my-7 border-t-2 border-dashed border-chalk/15"
      />
      <p className="text-sm text-chalk/60">Session code</p>
      <p
        className="mt-2 flex gap-1.5 font-display text-6xl font-black leading-none text-bolt [transform:translateZ(60px)] sm:gap-2 sm:text-8xl"
        aria-label={`Example session code ${code.join(" ")}`}
      >
        {code.map((d, i) => (
          <span
            key={`${area}-${goal}-${i}`}
            className="rounded-xl bg-chalk/[0.06] px-1.5 py-2"
          >
            <Wheel digit={d} delay={0.15 * i} />
          </span>
        ))}
      </p>
      <p className="mt-5 max-w-xs text-sm leading-relaxed text-chalk/65">
        Your code appears after you pay. The trainer can only start the session
        once you share it at the door.
      </p>
    </div>
  );
}

const TIMELINE = [
  {
    time: "9:40 PM",
    title: "Pick a coach and a slot",
    body: "Filter by area and goal, read reviews, and choose a free hour from the trainer's own calendar.",
  },
  {
    time: "9:42 PM",
    title: "Pay with UPI or card",
    body: "Razorpay handles the payment. Trainrr holds it until your session actually happens.",
  },
  {
    time: "6:30 AM",
    title: "Share your code",
    body: "Your trainer arrives, you read out your 4-digit code, and the session starts.",
  },
  {
    time: "7:30 AM",
    title: "Rate the session",
    body: "Only people who finished a session can review it, so every rating is real.",
  },
];

const PROMISES = [
  {
    title: "A person checks every certificate",
    body: "Trainers upload their certifications and ID. Our team reviews them before anyone can book.",
  },
  {
    title: "Your money waits until you meet",
    body: "Payment is held until the session starts. Cancel 24 hours ahead and you get a full refund.",
  },
  {
    title: "Prices you can see upfront",
    body: "Trainrr sets session prices from experience and verified certificates. No haggling, no surprises.",
  },
  {
    title: "A health check before the first rep",
    body: "A one-minute PAR-Q screening tells your coach what to watch for.",
    href: "/parq",
    cta: "Take the health check",
  },
];

export default function HomePage() {
  const [area, setArea] = useState<string>(SERVICE_AREAS[0]);
  const [goal, setGoal] = useState<string>(GOALS[0].name);
  const top = PRICE_TIERS[0].base;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col overflow-x-clip bg-chalk font-sans text-rubber">
        <Navbar />

        {/* Hero: the headline makes the promise, the ticket shows it working. */}
        <section className="px-4 pb-20 pt-12 sm:px-8 sm:pt-20">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
            <div className="min-w-0">
              <DropHeadline
                text="A certified coach at your door by 6 AM"
                className="font-display text-[clamp(3.5rem,9vw,7.75rem)] font-black uppercase leading-[0.86] tracking-[-0.01em]"
              />
              <p className="mt-7 max-w-xl text-lg leading-relaxed text-steel">
                Book verified personal trainers for home, clubhouse or gym
                sessions across Bengaluru. Every session starts with a code only
                you hold.
              </p>

              <form
                action="/trainers"
                className="mt-10 max-w-2xl rounded-[24px] bg-white p-5 shadow-[0_1px_0_rgba(30,36,33,0.08)] ring-1 ring-rubber/10 sm:p-6"
              >
                <label className="block text-sm font-semibold" htmlFor="area">
                  Your area
                </label>
                <select
                  id="area"
                  name="location"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-rubber/15 bg-chalk px-4 py-3 text-base font-semibold"
                >
                  {SERVICE_AREAS.map((a) => (
                    <option key={a} value={a}>
                      {shortArea(a)}
                    </option>
                  ))}
                </select>

                <fieldset className="mt-5">
                  <legend className="text-sm font-semibold">
                    What do you want to work on?
                  </legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {GOALS.map((g) => {
                      const on = goal === g.name;
                      return (
                        <label
                          key={g.name}
                          className={`flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-rubber ${
                            on
                              ? "border-rubber bg-rubber text-chalk"
                              : "border-rubber/15 bg-chalk hover:border-rubber/40"
                          }`}
                        >
                          <input
                            type="radio"
                            name="specialization"
                            value={g.name}
                            checked={on}
                            onChange={() => setGoal(g.name)}
                            className="sr-only"
                          />
                          <Plate className={g.plate} />
                          {g.name}
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <button
                  type="submit"
                  className="mt-6 w-full rounded-xl bg-rubber px-6 py-4 text-base font-bold text-chalk transition-colors hover:bg-black sm:w-auto"
                >
                  Find coaches in {shortArea(area)}
                </button>
              </form>
            </div>

            <motion.div
              className="min-w-0"
              initial={{ opacity: 0, y: 60, rotate: 6 }}
              animate={{ opacity: 1, y: 0, rotate: -1.5 }}
              transition={{ type: "spring", stiffness: 120, damping: 16, delay: 0.55 }}
            >
              <Tilt3D className="rounded-[28px]" rest={{ x: 4, y: -8 }}>
                <SessionTicket area={area} goal={goal} />
              </Tilt3D>
            </motion.div>
          </div>
        </section>
        <div className="-mt-6 pb-10">
          <Barbell goals={GOALS} selected={goal} />
        </div>

        {/* Featured trainers */}
        <div className="border-y border-rubber/10 bg-white">
          <FeaturedTrainers />
        </div>

        <AreaTicker
          areas={SERVICE_AREAS.map(shortArea)}
          dots={GOALS.map((g) => g.plate)}
        />

        {/* How a session works: scroll runs the clock from booking night to session morning. */}
        <NightClock
          heading="From booking to your first set in one night's sleep"
          steps={TIMELINE}
        />

        {/* Pricing: the real tiers from the platform's pricing rules. */}
        <section className="bg-chalk-deep px-4 py-24 sm:px-8">
          <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[1fr_1.3fr]">
            <div>
              <h2 className="font-display text-5xl font-black uppercase leading-[0.92] sm:text-6xl">
                What an hour costs
              </h2>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-steel">
                Trainrr sets every price from the trainer&apos;s experience.
                Each approved certificate adds ₹{CERT_BONUS}, up to ₹
                {MAX_CERT_BONUS}. You see the final price before you pay.
              </p>
            </div>
            <ul
              className="self-end"
              aria-label="Session price by trainer experience"
            >
              {[...PRICE_TIERS].reverse().map((t, i) => (
                <li
                  key={t.label}
                  className="grid grid-cols-[6.5rem_1fr_auto] items-center gap-4 border-t border-rubber/15 py-5 sm:grid-cols-[8rem_1fr_auto] sm:gap-6"
                >
                  <span className="text-lg font-semibold">{t.label}</span>
                  <span aria-hidden className="h-4">
                    <GrowBar
                      pct={(t.base / top) * 100}
                      className={TIER_PLATES[TIER_PLATES.length - 1 - i]}
                      delay={i * 0.12}
                    />
                  </span>
                  <span className="text-right font-display text-3xl font-black tabular-nums sm:text-4xl">
                    <CountUp to={t.base} prefix="₹" />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Promises: they stack up as you scroll, each one landing on the last. */}
        <StackCards
          heading="Why people trust a stranger in their living room"
          items={PROMISES}
          colours={["#c9302a", "#1f57d6", "#f4c21b", "#17804a"]}
        />

        {/* Areas */}
        <section className="border-t border-rubber/10 px-4 py-20 sm:px-8">
          <div className="mx-auto max-w-7xl">
            <h2 className="font-display text-4xl font-black uppercase sm:text-5xl">
              Training in 12 neighbourhoods
            </h2>
            <ul className="mt-8 flex flex-wrap gap-x-3 gap-y-3">
              {SERVICE_AREAS.map((a) => (
                <li key={a}>
                  <Link
                    href={`/trainers?location=${encodeURIComponent(a)}`}
                    className="inline-block rounded-full border border-rubber/20 px-4 py-2 font-semibold transition-colors hover:border-rubber hover:bg-rubber hover:text-chalk"
                  >
                    {shortArea(a)}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-steel">More of Bengaluru is on the way.</p>
          </div>
        </section>

        {/* Trainer recruitment */}
        <section className="bg-rubber px-4 py-24 text-chalk sm:px-8">
          <div className="mx-auto grid max-w-7xl items-end gap-12 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <h2 className="font-display text-[clamp(3rem,7vw,6rem)] font-black uppercase leading-[0.88]">
                Coach on your hours. Get paid for every session.
              </h2>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-chalk/70">
                Publish your free slots, get booked by clients near you, and get
                paid after every session. We handle payments, reminders and
                verification.
              </p>
            </div>
            <div>
              <ul className="space-y-3 text-lg">
                {[
                  "Free to join, no monthly fee",
                  "You choose when and where you train",
                  "Your price rises with experience and certificates",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-3">
                    <Check
                      className="mt-1 h-5 w-5 shrink-0 text-bolt"
                      strokeWidth={3}
                    />
                    {line}
                  </li>
                ))}
              </ul>
              <Link
                href="/register?role=trainer"
                className="mt-8 inline-block w-full rounded-xl bg-chalk px-6 py-4 text-center text-base font-bold text-rubber transition-colors hover:bg-white"
              >
                Apply as a trainer
              </Link>
            </div>
          </div>
        </section>

        {/* Founder */}
        <section className="px-4 py-24 sm:px-8">
          <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[auto_1fr] lg:gap-20">
            <Tilt3D className="w-fit rounded-[32px]" max={10}>
              <div className="relative grid h-64 w-64 place-items-center overflow-hidden rounded-[32px] bg-rubber [transform-style:preserve-3d] sm:h-80 sm:w-80">
                <span aria-hidden className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-plate-red" />
                <span aria-hidden className="absolute -bottom-12 -left-12 h-44 w-44 rounded-full bg-plate-blue" />
                <span className="relative font-display text-[7.5rem] font-black leading-none text-bolt [transform:translateZ(50px)] sm:text-[9.5rem]">
                  LP
                </span>
              </div>
            </Tilt3D>
            <div>
              <p className="text-sm font-semibold text-steel">Founder</p>
              <h2 className="mt-2 font-display text-5xl font-black uppercase leading-[0.92] sm:text-7xl">
                Laalu Prasad S K
              </h2>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-steel">
                I coach on the gym floor in Bengaluru every morning. I built
                Trainrr so certified trainers get booked fairly and clients get a
                coach they can actually trust. Questions, ideas or problems come
                straight to me.
              </p>
              <ul className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <li>
                  <a
                    href="mailto:laaluprasadsk@gmail.com"
                    className="inline-flex items-center gap-3 rounded-xl bg-rubber px-5 py-3.5 font-semibold text-chalk transition-colors hover:bg-black"
                  >
                    <Mail className="h-5 w-5 text-bolt" />
                    laaluprasadsk@gmail.com
                  </a>
                </li>
                <li>
                  <a
                    href="tel:+917019493504"
                    className="inline-flex items-center gap-3 rounded-xl border-2 border-rubber px-5 py-3 font-semibold transition-colors hover:bg-rubber hover:text-chalk"
                  >
                    <Phone className="h-5 w-5" />
                    +91 70194 93504
                  </a>
                </li>
                <li>
                  <a
                    href="https://wa.me/917019493504"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-3 rounded-xl border-2 border-rubber px-5 py-3 font-semibold transition-colors hover:bg-plate-green hover:border-plate-green hover:text-chalk"
                  >
                    <MessageCircle className="h-5 w-5" />
                    WhatsApp
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <footer className="border-t border-rubber/10 px-4 py-12 sm:px-8">
          <div className="mx-auto flex max-w-7xl flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
            <Logo className="text-lg" markClassName="h-8 w-8" />
            <nav
              aria-label="Footer"
              className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-steel"
            >
              {[
                ["/trainers", "Find trainers"],
                ["/about", "About"],
                ["/contact", "Contact"],
                ["/terms", "Terms"],
                ["/privacy", "Privacy"],
                ["/cancellation-refunds", "Cancellation & refunds"],
                ["/parq", "Health screening"],
              ].map(([href, label]) => (
                <Link key={href} href={href} className="hover:text-rubber">
                  {label}
                </Link>
              ))}
            </nav>
            <p className="text-sm text-steel">© 2026 Trainrr</p>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
