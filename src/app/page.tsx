"use client";

import { useState } from "react";
import Link from "next/link";
import { MotionConfig, motion } from "motion/react";
import {
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  ChevronRight,
  CreditCard,
  Dumbbell,
  HeartPulse,
  KeyRound,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { FeaturedTrainers } from "@/components/FeaturedTrainers";
import { Navbar } from "@/components/layout/Navbar";
import {
  Aurora,
  FadeIn,
  GlowBorder,
  Marquee,
  OtpDemo,
  RevealWords,
  RotatingWord,
  SpotlightCard,
} from "@/components/landing/effects";

const AREAS = [
  ["indiranagar", "Indiranagar, Bengaluru"],
  ["koramangala", "Koramangala, Bengaluru"],
  ["hsr", "HSR Layout, Bengaluru"],
  ["whitefield", "Whitefield, Bengaluru"],
];
const GOALS = [
  "Strength & Conditioning",
  "Hypertrophy",
  "Fat Loss",
  "Yoga",
  "Calisthenics",
];

const STEPS = [
  {
    icon: MapPin,
    title: "Find a verified coach",
    body: "Filter by area, goal, price and rating. Every trainer's certificates are checked before they go live.",
  },
  {
    icon: CalendarClock,
    title: "Book a real slot",
    body: "Pick a time from the trainer's live calendar, choose home or gym, and pay securely with Razorpay.",
  },
  {
    icon: KeyRound,
    title: "Start with your code",
    body: "You get a 4-digit session code. Your trainer enters it when you meet, so every session is verified in person.",
  },
];

export default function HomePage() {
  const [area, setArea] = useState(AREAS[0][0]);
  const [goal, setGoal] = useState(GOALS[0]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-[#040d0a] font-sans text-white">
        <Navbar />

        {/* Hero */}
        <section className="relative overflow-hidden px-4 pb-24 pt-20 sm:px-6 sm:pt-28">
          <Aurora />
          <div className="relative z-10 mx-auto max-w-6xl text-center">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mx-auto inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-1.5 text-xs font-semibold text-emerald-200 backdrop-blur"
            >
              <Sparkles className="h-4 w-4 text-lime-300" />
              Certified personal trainers in Bengaluru
            </motion.div>

            <h1 className="mx-auto mt-8 max-w-5xl text-5xl font-black leading-[1.05] tracking-tight sm:text-7xl">
              <RevealWords text="Your personal trainer for" />
              <br />
              <RotatingWord
                words={[
                  "fat loss.",
                  "strength.",
                  "yoga.",
                  "calisthenics.",
                  "your schedule.",
                ]}
              />
            </h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.6 }}
              className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-emerald-50/70 sm:text-lg"
            >
              Book 1-on-1 sessions at your home, clubhouse or gym. Verified
              coaches, secure payments, and every session confirmed with a code
              only you hold.
            </motion.p>

            {/* Search */}
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.8, duration: 0.6, ease: "easeOut" }}
              className="mx-auto mt-12 max-w-3xl"
            >
              <GlowBorder>
                <div className="flex flex-col items-stretch gap-3 p-3 text-left sm:flex-row sm:items-end sm:p-4">
                  <label className="flex-1">
                    <span className="mb-1 flex items-center gap-1 px-1 text-[11px] font-bold uppercase tracking-wider text-emerald-200/60">
                      <MapPin className="h-3.5 w-3.5 text-emerald-400" /> Area
                    </span>
                    <select
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white outline-none focus:border-emerald-400"
                    >
                      {AREAS.map(([v, l]) => (
                        <option key={v} value={v} className="text-slate-900">
                          {l}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex-1">
                    <span className="mb-1 flex items-center gap-1 px-1 text-[11px] font-bold uppercase tracking-wider text-emerald-200/60">
                      <Dumbbell className="h-3.5 w-3.5 text-emerald-400" /> Goal
                    </span>
                    <select
                      value={goal}
                      onChange={(e) => setGoal(e.target.value)}
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white outline-none focus:border-emerald-400"
                    >
                      {GOALS.map((g) => (
                        <option key={g} value={g} className="text-slate-900">
                          {g}
                        </option>
                      ))}
                    </select>
                  </label>
                  <motion.div
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <Link
                      href={`/trainers?location=${area}&specialization=${encodeURIComponent(goal)}`}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-lime-300 px-7 py-3.5 text-sm font-extrabold text-emerald-950 shadow-[0_0_40px_-10px_rgba(132,204,22,0.8)]"
                    >
                      Find coaches <ArrowRight className="h-4 w-4" />
                    </Link>
                  </motion.div>
                </div>
              </GlowBorder>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.1 }}
              className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-emerald-50/70"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-400" /> Credentials
                reviewed
              </span>
              <span className="flex items-center gap-2">
                <Star className="h-5 w-5 fill-amber-400 text-amber-400" />{" "}
                Reviews from real sessions
              </span>
              <span className="flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-emerald-400" /> OTP-verified
                sessions
              </span>
            </motion.div>
          </div>
        </section>

        <div className="border-y border-white/5 py-6">
          <Marquee
            items={[
              "Fat loss",
              "Strength & conditioning",
              "Hypertrophy",
              "Yoga",
              "Calisthenics",
              "Mobility",
              "Home sessions",
              "Clubhouse gyms",
              "Morning slots",
              "Evening slots",
            ]}
          />
        </div>

        {/* Featured trainers keep their light card style on a soft panel */}
        <div className="bg-[#f4f8f6] text-slate-900">
          <FeaturedTrainers />
        </div>

        {/* How it works */}
        <section className="relative px-4 py-24 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <FadeIn className="text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-emerald-400">
                How it works
              </p>
              <h2 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
                Three steps to your first session
              </h2>
            </FadeIn>
            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {STEPS.map((s, i) => (
                <FadeIn key={s.title} delay={i * 0.12}>
                  <SpotlightCard className="h-full p-8">
                    <div className="flex items-center justify-between">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/15 text-emerald-300">
                        <s.icon className="h-6 w-6" />
                      </span>
                      <span className="font-mono text-5xl font-black text-white/5">
                        0{i + 1}
                      </span>
                    </div>
                    <h3 className="mt-6 text-xl font-bold">{s.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-emerald-50/60">
                      {s.body}
                    </p>
                  </SpotlightCard>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* Bento: trust features */}
        <section className="px-4 pb-24 sm:px-6">
          <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-3">
            <FadeIn className="md:col-span-2">
              <SpotlightCard className="h-full p-8 sm:p-10">
                <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-lime-300">
                  Session code
                </p>
                <h3 className="mt-3 max-w-md text-3xl font-black tracking-tight">
                  No code, no session. Your money is protected.
                </h3>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-emerald-50/60">
                  After you pay, your booking page shows a private 4-digit code.
                  The trainer can only start the session after you share it in
                  person.
                </p>
                <div className="mt-8">
                  <OtpDemo />
                </div>
              </SpotlightCard>
            </FadeIn>
            <FadeIn delay={0.1}>
              <SpotlightCard className="h-full p-8">
                <BadgeCheck className="h-8 w-8 text-emerald-300" />
                <h3 className="mt-5 text-xl font-bold">
                  Verified coaches only
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-emerald-50/60">
                  We review certificates before a trainer appears in search.
                </p>
              </SpotlightCard>
            </FadeIn>
            <FadeIn delay={0.15}>
              <SpotlightCard className="h-full p-8">
                <CreditCard className="h-8 w-8 text-emerald-300" />
                <h3 className="mt-5 text-xl font-bold">Secure payments</h3>
                <p className="mt-2 text-sm leading-relaxed text-emerald-50/60">
                  Pay with UPI, cards or netbanking through Razorpay.
                </p>
              </SpotlightCard>
            </FadeIn>
            <FadeIn delay={0.2}>
              <SpotlightCard className="h-full p-8">
                <Star className="h-8 w-8 text-amber-300" />
                <h3 className="mt-5 text-xl font-bold">Honest reviews</h3>
                <p className="mt-2 text-sm leading-relaxed text-emerald-50/60">
                  Only clients who finished a session can leave a rating.
                </p>
              </SpotlightCard>
            </FadeIn>
            <FadeIn delay={0.25}>
              <SpotlightCard className="h-full p-8">
                <HeartPulse className="h-8 w-8 text-rose-300" />
                <h3 className="mt-5 text-xl font-bold">Health check first</h3>
                <p className="mt-2 text-sm leading-relaxed text-emerald-50/60">
                  A 1-minute PAR-Q screening helps your coach train you safely.
                </p>
                <Link
                  href="/parq"
                  className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-emerald-300 hover:text-emerald-200"
                >
                  Take the screening <ChevronRight className="h-4 w-4" />
                </Link>
              </SpotlightCard>
            </FadeIn>
          </div>
        </section>

        {/* Trainer CTA */}
        <section className="px-4 pb-28 sm:px-6">
          <FadeIn className="mx-auto max-w-6xl">
            <GlowBorder>
              <div className="relative overflow-hidden px-8 py-14 sm:px-14">
                <div
                  aria-hidden
                  className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-lime-400/20 blur-3xl"
                />
                <div className="relative grid items-center gap-10 md:grid-cols-[1.4fr_1fr]">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-lime-300">
                      For trainers
                    </p>
                    <h2 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
                      Free hours? Fill them with paying clients.
                    </h2>
                    <p className="mt-4 max-w-xl text-emerald-50/70">
                      Set your price, publish your free slots, and get booked by
                      clients near you. Keep 85% of every session.
                    </p>
                  </div>
                  <div className="space-y-4">
                    {[
                      [Wallet, "Keep 85% of your session price"],
                      [CalendarClock, "You control your calendar"],
                      [TrendingUp, "Build your own client base"],
                    ].map(([Icon, label]) => {
                      const I = Icon as typeof Wallet;
                      return (
                        <div
                          key={label as string}
                          className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold"
                        >
                          <I className="h-5 w-5 text-emerald-300" />
                          {label as string}
                        </div>
                      );
                    })}
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Link
                        href="/onboarding"
                        className="flex items-center justify-center gap-2 rounded-2xl bg-white px-6 py-4 text-sm font-extrabold text-emerald-950"
                      >
                        Apply as a trainer <ArrowRight className="h-4 w-4" />
                      </Link>
                    </motion.div>
                  </div>
                </div>
              </div>
            </GlowBorder>
          </FadeIn>
        </section>

        <footer className="mt-auto border-t border-white/5 px-4 py-12 sm:px-6">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 sm:flex-row">
            <div className="flex items-center gap-2 text-lg font-black">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-emerald-950">
                <Dumbbell className="h-4 w-4" />
              </span>
              Trainrr<span className="text-lime-300">.</span>
            </div>
            <nav
              aria-label="Footer"
              className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-emerald-50/50"
            >
              {[
                ["/trainers", "Find trainers"],
                ["/about", "About"],
                ["/contact", "Contact"],
                ["/terms", "Terms"],
                ["/privacy", "Privacy"],
                ["/cancellation-refunds", "Cancellation & refunds"],
                ["/parq", "Health screening"],
                ["/onboarding", "Trainer application"],
              ].map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  className="transition hover:text-white"
                >
                  {label}
                </Link>
              ))}
            </nav>
            <p className="text-xs text-emerald-50/40">© 2026 Trainrr.</p>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
