"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useAnimate,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { Check } from "lucide-react";

/* ---------------------------------------------------------------- headline */

/** Words drop onto the page like plates hitting the floor, one after another. */
export function DropHeadline({ text, className }: { text: string; className: string }) {
  const words = text.split(" ");
  return (
    <h1 className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-visible">
          <motion.span
            className="inline-block"
            initial={{ y: "-1.1em", opacity: 0, rotate: i % 2 ? 4 : -4 }}
            animate={{ y: 0, opacity: 1, rotate: 0 }}
            transition={{
              type: "spring",
              stiffness: 520,
              damping: 18,
              mass: 0.9,
              delay: 0.08 + i * 0.07,
            }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 && "\u00a0"}
        </span>
      ))}
    </h1>
  );
}

/* ----------------------------------------------------------------- barbell */

type Goal = { name: string; plate: string };
const PLATE_H = ["h-[100%]", "h-[88%]", "h-[76%]", "h-[64%]", "h-[46%]", "h-[36%]"];
const PLATE_W = "w-5 sm:w-8";

function Sleeve({ goals, side }: { goals: Goal[]; side: "left" | "right" }) {
  return (
    <div
      className={`absolute inset-y-0 flex items-center gap-[3px] ${
        side === "left" ? "right-[66%] flex-row-reverse" : "left-[66%]"
      }`}
    >
      {goals.map((g, i) => (
        <motion.span
          key={g.name}
          layout
          initial={{ x: side === "left" ? "-120vw" : "120vw", rotateY: side === "left" ? -540 : 540 }}
          animate={{ x: 0, rotateY: 0 }}
          transition={{
            x: { type: "spring", stiffness: 140, damping: 17, delay: 0.9 + i * 0.09 },
            rotateY: { duration: 1.1, ease: [0.2, 0.8, 0.2, 1], delay: 0.9 + i * 0.09 },
            layout: { type: "spring", stiffness: 380, damping: 28 },
          }}
          className={`relative block shrink-0 rounded-[6px] ${PLATE_W} ${PLATE_H[i]} ${g.plate} shadow-[inset_-4px_0_0_rgba(0,0,0,0.18),inset_3px_0_0_rgba(255,255,255,0.25)]`}
        />
      ))}
      {/* sleeve end */}
      <span className="block h-4 w-10 shrink-0 rounded-sm bg-[#9aa39e] sm:w-16" />
    </div>
  );
}

/**
 * A loaded barbell across the hero. The chosen goal's plate is always the
 * innermost, heaviest plate: picking a goal re-racks the bar.
 */
export function Barbell({ goals, selected }: { goals: readonly Goal[]; selected: string }) {
  const [scope, animateBar] = useAnimate();
  const first = useRef(true);
  const ordered = [
    ...goals.filter((g) => g.name === selected),
    ...goals.filter((g) => g.name !== selected),
  ];

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    // The bar dips and bounces as the new plate lands.
    animateBar(scope.current, { y: [0, 10, -4, 0] }, { duration: 0.55, ease: "easeOut" });
  }, [selected, animateBar, scope]);

  return (
    <div aria-hidden className="relative h-36 overflow-hidden [perspective:900px] sm:h-52">
      <div ref={scope} className="absolute inset-0">
        {/* the bar */}
        <motion.span
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.8, delay: 0.5, ease: [0.7, 0, 0.2, 1] }}
          className="absolute left-[-5%] right-[-5%] top-1/2 h-2.5 -translate-y-1/2 rounded-full bg-gradient-to-b from-[#b9c1bc] via-[#7d8781] to-[#5c6560] sm:h-3.5"
        />
        {/* knurling between the collars */}
        <span className="absolute left-[34%] right-[34%] top-1/2 h-2.5 -translate-y-1/2 bg-[repeating-linear-gradient(90deg,rgba(0,0,0,0.25)_0_2px,transparent_2px_5px)] sm:h-3.5" />
        {/* collars */}
        <span className="absolute left-[33.2%] top-1/2 h-8 w-3 -translate-y-1/2 rounded-sm bg-[#6b746f] sm:h-10 sm:w-4" />
        <span className="absolute right-[33.2%] top-1/2 h-8 w-3 -translate-y-1/2 rounded-sm bg-[#6b746f] sm:h-10 sm:w-4" />
        <Sleeve goals={ordered} side="left" />
        <Sleeve goals={ordered} side="right" />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- counters */

/** Counts up from zero the first time it scrolls into view. */
export function CountUp({
  to,
  prefix = "",
  suffix = "",
  duration = 1.4,
}: {
  to: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px" });
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const c = animate(0, to, {
      duration: reduce ? 0 : duration,
      ease: [0.2, 0.8, 0.2, 1],
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => c.stop();
  }, [inView, to, duration]);
  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {value.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}

/** A bar that grows to its width when scrolled into view. */
export function GrowBar({ pct, className, delay = 0 }: { pct: number; className: string; delay?: number }) {
  return (
    <motion.span
      className={`block h-4 origin-left rounded-full ${className}`}
      style={{ width: `${pct}%` }}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ type: "spring", stiffness: 90, damping: 16, delay }}
    />
  );
}

/* ------------------------------------------------------------- night clock */

type Step = { time: string; title: string; body: string };

// Minutes after 9:40 PM for each step: the night passes between step 2 and 3.
const STEP_MIN = [0, 2, 530, 590];

function fmt(mins: number) {
  const total = (21 * 60 + 40 + Math.round(mins)) % (24 * 60);
  const h24 = Math.floor(total / 60);
  const m = total % 60;
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h}:${String(m).padStart(2, "0")} ${h24 < 12 ? "AM" : "PM"}`;
}

/**
 * Scroll-driven: the clock runs from 9:40 PM to 7:30 AM as you scroll, and
 * the section turns from night to morning while the hands race overnight.
 */
export function NightClock({ steps, heading }: { steps: Step[]; heading: string }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const mins = useTransform(p, [0.12, 0.37, 0.62, 0.87], STEP_MIN);
  const hourRot = useTransform(mins, (m) => 290 + m * 0.5);
  const minRot = useTransform(mins, (m) => 240 + m * 6);
  // Night to morning. Text flips at the midpoint so it never matches the background.
  const bg = useTransform(p, [0.44, 0.56], ["#1e2421", "#edefe8"]);
  const fg = useTransform(p, [0.499, 0.5], ["#edefe8", "#1e2421"]);
  const sun = useTransform(p, [0.45, 0.65], [0, 1]);
  const moon = useTransform(p, [0.3, 0.5], [1, 0]);
  const [active, setActive] = useState(0);
  const [label, setLabel] = useState(fmt(0));
  useMotionValueEvent(p, "change", (v) => setActive(Math.min(3, Math.max(0, Math.floor(v * 4)))));
  useMotionValueEvent(mins, "change", (m) => setLabel(fmt(m)));

  return (
    <motion.section ref={ref} style={{ backgroundColor: bg, color: fg }} className="relative h-[320vh]">
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden px-4 sm:px-8">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div className="flex flex-col items-start gap-6">
            <h2 className="max-w-xl font-display text-4xl font-black uppercase leading-[0.92] sm:text-6xl">
              {heading}
            </h2>
            <div className="relative h-36 w-36 sm:h-64 sm:w-64">
              <motion.span style={{ opacity: moon }} className="absolute -right-2 -top-2 h-8 w-8 rounded-full shadow-[inset_-7px_-3px_0_0_#f4c21b] sm:h-10 sm:w-10" />
              <motion.span style={{ opacity: sun }} className="absolute -right-3 -top-3 h-10 w-10 rounded-full bg-plate-yellow shadow-[0_0_40px_10px_rgba(244,194,27,0.45)] sm:h-12 sm:w-12" />
              <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden>
                <circle cx="100" cy="100" r="94" fill="none" stroke="currentColor" strokeWidth="6" />
                {Array.from({ length: 12 }, (_, i) => (
                  <line
                    key={i}
                    x1="100"
                    y1={i % 3 ? 16 : 12}
                    x2="100"
                    y2={i % 3 ? 26 : 32}
                    stroke="currentColor"
                    strokeWidth={i % 3 ? 3 : 6}
                    strokeLinecap="round"
                    transform={`rotate(${i * 30} 100 100)`}
                  />
                ))}
                <motion.g style={{ rotate: hourRot, transformBox: "view-box", transformOrigin: "100px 100px" }}>
                  <line x1="100" y1="100" x2="100" y2="52" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
                </motion.g>
                <motion.g style={{ rotate: minRot, transformBox: "view-box", transformOrigin: "100px 100px" }}>
                  <line x1="100" y1="100" x2="100" y2="30" stroke="#c9302a" strokeWidth="5" strokeLinecap="round" />
                </motion.g>
                <circle cx="100" cy="100" r="8" fill="#c9302a" />
              </svg>
            </div>
            <p className="font-display text-5xl font-black tabular-nums sm:text-7xl">{label}</p>
          </div>

          <ol className="space-y-5 sm:space-y-7">
            {steps.map((s, i) => {
              const on = i === active;
              return (
                <li key={s.time} className="flex gap-4">
                  <span
                    className={`mt-1.5 h-3 w-3 shrink-0 rounded-full transition-all duration-300 ${
                      on ? "scale-150 bg-plate-red" : i < active ? "bg-current opacity-60" : "bg-current opacity-20"
                    }`}
                  />
                  <div className={`transition-opacity duration-300 ${on ? "opacity-100" : "opacity-35"}`}>
                    <p className="text-sm font-semibold tabular-nums opacity-70">{s.time}</p>
                    <h3 className="text-xl font-bold sm:text-2xl">{s.title}</h3>
                    <p className={`mt-1 max-w-md leading-relaxed opacity-80 ${on ? "block" : "hidden sm:block"}`}>
                      {s.body}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </motion.section>
  );
}

/* ------------------------------------------------------------------ ticker */

export function AreaTicker({ areas, dots }: { areas: string[]; dots: string[] }) {
  const row = areas.map((a, i) => (
    <span key={a + i} className="flex items-center gap-8 pr-8">
      <span>{a}</span>
      <span className={`h-5 w-5 rounded-full ring-[3px] ring-rubber sm:h-7 sm:w-7 ${dots[i % dots.length]}`} />
    </span>
  ));
  return (
    <div className="marquee overflow-hidden border-y-2 border-rubber bg-plate-yellow py-5 text-rubber" aria-hidden>
      <div className="marquee-track flex w-max font-display text-4xl font-black uppercase sm:text-6xl">
        <div className="flex">{row}</div>
        <div className="flex">{row}</div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ stack cards */

type StackItem = { title: string; body: string; href?: string; cta?: string };

function StackCard({
  item,
  i,
  n,
  progress,
  colour,
}: {
  item: StackItem;
  i: number;
  n: number;
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
  colour: string;
}) {
  // Earlier cards shrink back slightly as the later ones land on top of them.
  const scale = useTransform(progress, [i / n, 1], [1, 1 - (n - 1 - i) * 0.05]);
  return (
    <div className="sticky h-[70svh]" style={{ top: `calc(6rem + ${i * 1.75}rem)` }}>
      <motion.article
        style={{ scale, transformOrigin: "top center" }}
        className="relative flex min-h-[18rem] flex-col justify-between gap-10 overflow-hidden rounded-[32px] bg-rubber p-8 text-chalk shadow-[0_-20px_50px_-30px_rgba(30,36,33,0.7)] sm:min-h-[22rem] sm:p-12"
      >
        <span aria-hidden className="absolute inset-y-0 left-0 w-3 sm:w-4" style={{ background: colour }} />
        <span aria-hidden className="grid h-14 w-14 place-items-center rounded-full sm:h-16 sm:w-16" style={{ background: colour }}>
          <Check className={`h-7 w-7 ${colour === "#f4c21b" ? "text-rubber" : "text-chalk"}`} strokeWidth={3} />
        </span>
        <div className="max-w-2xl">
          <h3 className="font-display text-4xl font-black uppercase leading-[0.95] sm:text-6xl">{item.title}</h3>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-chalk/70">{item.body}</p>
          {item.href && (
            <a
              href={item.href}
              className="mt-5 inline-block rounded-xl bg-chalk px-5 py-3 font-bold text-rubber transition-colors hover:bg-bolt"
            >
              {item.cta}
            </a>
          )}
        </div>
      </motion.article>
    </div>
  );
}

/** Cards slide up and stack on top of each other as you scroll. */
export function StackCards({ items, colours, heading }: { items: StackItem[]; colours: string[]; heading: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <section className="px-4 pt-24 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <h2 className="max-w-3xl font-display text-5xl font-black uppercase leading-[0.92] sm:text-6xl">{heading}</h2>
        <div ref={ref} className="mt-12">
          {items.map((item, i) => (
            <StackCard
              key={item.title}
              item={item}
              i={i}
              n={items.length}
              progress={scrollYProgress}
              colour={colours[i % colours.length]}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- 3D tilt */

/**
 * Tilts its child in 3D toward the pointer, with a moving glare. Children can
 * use `[transform:translateZ(..)]` to float above the surface. Mouse only:
 * touch users scroll the page instead of fighting a tilt.
 */
export function Tilt3D({
  children,
  className = "",
  max = 12,
  rest = { x: 0, y: 0 },
}: {
  children: React.ReactNode;
  className?: string;
  max?: number;
  rest?: { x: number; y: number };
}) {
  const ref = useRef<HTMLDivElement>(null);
  const rx = useSpring(rest.x, { stiffness: 180, damping: 18 });
  const ry = useSpring(rest.y, { stiffness: 180, damping: 18 });
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const glare = useMotionTemplate`radial-gradient(420px circle at ${gx}% ${gy}%, rgba(255,255,255,0.16), transparent 55%)`;
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 2 * max);
    rx.set(-(py - 0.5) * 2 * max);
    gx.set(px * 100);
    gy.set(py * 100);
  };
  const leave = () => {
    rx.set(rest.x);
    ry.set(rest.y);
  };
  return (
    <div ref={ref} onPointerMove={move} onPointerLeave={leave} className={`[perspective:1100px] ${className}`}>
      <motion.div style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }} className="relative">
        {children}
        <motion.span
          aria-hidden
          style={{ background: glare }}
          className="pointer-events-none absolute inset-0 rounded-[inherit] mix-blend-screen"
        />
      </motion.div>
    </div>
  );
}
