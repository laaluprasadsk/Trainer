"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import { BadgeCheck, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { useResource, Notice } from "./ui/marketplace";
import { Tilt3D } from "./landing/motion";

type Trainer = {
  id: string;
  slug: string;
  avatarUrl: string | null;
  firstName: string;
  lastName: string;
  homeLocationName: string;
  hourlyRate: number;
  specializations: string[];
};

/** Goal colour for a trainer's first specialisation, matching the homepage plates. */
const PLATE: Record<string, string> = {
  "Strength & Conditioning": "#c9302a",
  Hypertrophy: "#1f57d6",
  "Fat Loss": "#f4c21b",
  Calisthenics: "#17804a",
  Yoga: "#fbfbf8",
  "Post-Rehab": "#8a938e",
};
const FALLBACK = ["#c9302a", "#1f57d6", "#17804a", "#f4c21b"];
const plateFor = (t: Trainer, i: number) =>
  PLATE[t.specializations[0]] ?? FALLBACK[i % FALLBACK.length];
const darkText = (hex: string) => hex === "#f4c21b" || hex === "#fbfbf8";

/** Spotlight: a soft light follows the pointer across the card (desktop only). */
function Spotlight({ children, className }: { children: React.ReactNode; className: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--sx", `${e.clientX - r.left}px`);
    el.style.setProperty("--sy", `${e.clientY - r.top}px`);
  };
  return (
    <div ref={ref} onPointerMove={move} className={`group/spot relative overflow-hidden ${className}`}>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100"
        style={{
          background:
            "radial-gradient(380px circle at var(--sx, 50%) var(--sy, 50%), rgba(198,255,0,0.22), transparent 60%)",
        }}
      />
      {children}
    </div>
  );
}

function TrainerCard({ t, i }: { t: Trainer; i: number }) {
  const plate = plateFor(t, i);
  return (
    <Spotlight className="h-full rounded-[28px] bg-rubber text-chalk shadow-[0_30px_60px_-25px_rgba(30,36,33,0.55)]">
      <div className="relative h-56 overflow-hidden sm:h-64" style={{ background: plate }}>
        {t.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={t.avatarUrl} alt="" className="h-full w-full object-cover" draggable={false} />
        ) : (
          <span
            aria-hidden
            className={`absolute -bottom-6 left-5 font-display text-[11rem] font-black leading-none tracking-tight ${
              darkText(plate) ? "text-rubber/85" : "text-chalk/90"
            }`}
          >
            {t.firstName[0]}
            {t.lastName[0]}
          </span>
        )}
        <span className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full bg-rubber/85 px-3 py-1.5 text-xs font-semibold text-bolt">
          <BadgeCheck className="h-3.5 w-3.5" /> Verified
        </span>
      </div>
      <div className="p-6">
        <h3 className="text-2xl font-bold">
          {t.firstName} {t.lastName}
        </h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-chalk/65">
          <MapPin className="h-4 w-4" />
          {t.homeLocationName.replace(", Bengaluru", "")}
        </p>
        {t.specializations.length > 0 && (
          <p className="mt-1.5 text-sm text-chalk/65">{t.specializations.slice(0, 3).join(", ")}</p>
        )}
        <div className="mt-5 flex items-end justify-between gap-4">
          <p className="font-display text-4xl font-black">
            ₹{Math.round(t.hourlyRate).toLocaleString("en-IN")}
            <span className="ml-1 font-sans text-sm font-semibold text-chalk/60">per hour</span>
          </p>
          <Link
            href={`/trainers/${t.slug}`}
            className="rounded-xl bg-chalk px-4 py-2.5 text-sm font-bold text-rubber transition-colors hover:bg-bolt"
          >
            View profile
          </Link>
        </div>
      </div>
    </Spotlight>
  );
}

/**
 * Card fan: the front coach sits centred, the others fan out behind like a
 * dealt hand. Swipe or drag to deal the next card; it auto-advances too.
 */
function TrainerDeck({ trainers }: { trainers: Trainer[] }) {
  const [front, setFront] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = trainers.length;
  const go = useCallback((d: number) => setFront((f) => (f + d + n) % n), [n]);

  useEffect(() => {
    if (paused || n < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => go(1), 4200);
    return () => clearInterval(id);
  }, [paused, n, go]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) go(1);
    else if (info.offset.x > 60 || info.velocity.x > 400) go(-1);
  };

  return (
    <div
      className="mt-12"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative mx-auto h-[30rem] max-w-md sm:h-[32rem]" role="region" aria-roledescription="carousel" aria-label="Featured coaches">
        <AnimatePresence initial={false}>
          {trainers.map((t, i) => {
            // Position relative to the front card: 0 front, ±1, ±2 fanned out.
            let rel = i - front;
            if (rel > n / 2) rel -= n;
            if (rel < -n / 2) rel += n;
            const hidden = Math.abs(rel) > 2;
            return (
              <motion.div
                key={t.id}
                className="absolute inset-x-0 top-0 mx-auto w-[88%] sm:w-full"
                style={{ zIndex: 10 - Math.abs(rel), pointerEvents: rel === 0 ? "auto" : "none" }}
                animate={{
                  x: `${rel * 34}%`,
                  y: Math.abs(rel) * 18,
                  rotate: rel * 7,
                  scale: 1 - Math.abs(rel) * 0.08,
                  opacity: hidden ? 0 : 1 - Math.abs(rel) * 0.15,
                }}
                transition={{ type: "spring", stiffness: 260, damping: 28 }}
                drag={rel === 0 && n > 1 ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.6}
                onDragEnd={onDragEnd}
                aria-hidden={rel !== 0}
              >
                <Tilt3D className="rounded-[28px]" max={9}>
                  <TrainerCard t={t} i={i} />
                </Tilt3D>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      {n > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <button onClick={() => go(-1)} aria-label="Previous coach" className="grid h-11 w-11 place-items-center rounded-full border border-rubber/20 hover:bg-rubber hover:text-chalk">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="flex gap-2">
            {trainers.map((t, i) => (
              <button
                key={t.id}
                onClick={() => setFront(i)}
                aria-label={`Show ${t.firstName} ${t.lastName}`}
                aria-current={i === front}
                className={`h-2.5 rounded-full transition-all ${i === front ? "w-7 bg-rubber" : "w-2.5 bg-rubber/25"}`}
              />
            ))}
          </div>
          <button onClick={() => go(1)} aria-label="Next coach" className="grid h-11 w-11 place-items-center rounded-full border border-rubber/20 hover:bg-rubber hover:text-chalk">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
}

export function FeaturedTrainers() {
  const { data, error, loading } = useResource<{ trainers: Trainer[] }>("/api/trainers/search");
  const trainers = data?.trainers.slice(0, 7) ?? [];
  return (
    <section className="overflow-x-clip px-4 py-20 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-5xl font-black uppercase leading-[0.92] text-rubber sm:text-6xl">
            Coaches you can book this week
          </h2>
          <Link href="/trainers" className="font-semibold text-rubber underline decoration-2 underline-offset-4">
            See all trainers
          </Link>
        </div>
        <Notice error={error} />
        {loading ? (
          <div className="mx-auto mt-12 h-[30rem] max-w-md animate-pulse rounded-[28px] bg-chalk" />
        ) : trainers.length ? (
          <TrainerDeck trainers={trainers} />
        ) : (
          !error && (
            <div className="mt-10 rounded-3xl border border-dashed border-rubber/25 p-8">
              <p className="text-lg font-semibold text-rubber">Our first coaches are being verified right now.</p>
              <p className="mt-2 max-w-xl text-steel">
                Every trainer&apos;s certificates are checked by hand before they can take bookings. Are you a
                certified trainer?{" "}
                <Link href="/register?role=trainer" className="font-semibold text-rubber underline underline-offset-4">
                  Apply to coach on Trainrr
                </Link>
                .
              </p>
            </div>
          )
        )}
      </div>
    </section>
  );
}
