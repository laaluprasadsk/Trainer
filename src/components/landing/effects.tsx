"use client";

import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useInView,
} from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** Soft aurora blobs drifting behind the hero. */
export function Aurora() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <motion.div
        className="absolute -left-32 -top-40 h-[34rem] w-[34rem] rounded-full bg-emerald-500/30 blur-[120px]"
        animate={{ x: [0, 80, -20, 0], y: [0, 40, 90, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -right-40 top-10 h-[30rem] w-[30rem] rounded-full bg-lime-400/20 blur-[120px]"
        animate={{ x: [0, -60, 30, 0], y: [0, 70, -30, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-[-12rem] left-1/3 h-[26rem] w-[26rem] rounded-full bg-teal-400/20 blur-[120px]"
        animate={{ x: [0, 50, -50, 0], y: [0, -40, 0, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
    </div>
  );
}

/** Words fade and rise in one after another. */
export function RevealWords({
  text,
  className,
  delay = 0,
}: {
  text: string;
  className?: string;
  delay?: number;
}) {
  return (
    <span className={className}>
      {text.split(" ").map((word, i) => (
        <motion.span
          key={`${word}-${i}`}
          className="inline-block"
          initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{
            delay: delay + i * 0.07,
            duration: 0.5,
            ease: "easeOut",
          }}
        >
          {word}&nbsp;
        </motion.span>
      ))}
    </span>
  );
}

/** Cycles through words with a vertical flip. */
export function RotatingWord({ words }: { words: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % words.length), 2200);
    return () => clearInterval(t);
  }, [words.length]);
  return (
    <span className="relative inline-flex overflow-hidden pb-[0.14em] align-bottom">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={words[i]}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="bg-gradient-to-r from-emerald-300 via-lime-200 to-teal-300 bg-clip-text text-transparent"
        >
          {words[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Card with a glow that follows the cursor. */
export function SpotlightCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const bg = useMotionTemplate`radial-gradient(380px circle at ${x}px ${y}px, rgba(52,211,153,0.18), transparent 70%)`;
  return (
    <div
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set(e.clientX - r.left);
        y.set(e.clientY - r.top);
      }}
      onMouseLeave={() => {
        x.set(-200);
        y.set(-200);
      }}
      className={`group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] ${className}`}
    >
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: bg }}
      />
      <div className="relative">{children}</div>
    </div>
  );
}

/** Fades a section in when it scrolls into view. */
export function FadeIn({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 32 }}
      animate={seen ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.6, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

/** Infinite horizontal ticker. */
export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
      <motion.div
        className="flex w-max gap-4"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
      >
        {row.map((item, i) => (
          <span
            key={`${item}-${i}`}
            className="whitespace-nowrap rounded-full border border-white/10 bg-white/5 px-5 py-2 text-sm font-semibold text-emerald-50/80"
          >
            {item}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/** Button/card wrapper with an animated conic gradient border. */
export function GlowBorder({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-3xl p-[1.5px] ${className}`}
    >
      <motion.div
        aria-hidden
        className="absolute inset-[-150%] bg-[conic-gradient(from_0deg,transparent_0deg,#34d399_60deg,#bef264_120deg,transparent_180deg)]"
        animate={{ rotate: 360 }}
        transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
      />
      <div className="relative h-full rounded-[calc(1.5rem-1.5px)] bg-[#06140f]">
        {children}
      </div>
    </div>
  );
}

/** Demo of the session code being typed in, digit by digit. */
export function OtpDemo() {
  const digits = ["4", "8", "2", "7"];
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: false, margin: "-60px" });
  return (
    <div ref={ref} className="flex gap-3">
      {digits.map((d, i) => (
        <motion.span
          key={i}
          className="flex h-16 w-14 items-center justify-center rounded-2xl border border-emerald-400/40 bg-emerald-400/10 font-mono text-3xl font-black text-emerald-200 shadow-[0_0_30px_-8px_rgba(52,211,153,0.6)]"
          initial={{ opacity: 0, scale: 0.6, rotateX: 90 }}
          animate={
            seen
              ? { opacity: 1, scale: 1, rotateX: 0 }
              : { opacity: 0, scale: 0.6, rotateX: 90 }
          }
          transition={{
            delay: 0.25 + i * 0.25,
            type: "spring",
            stiffness: 260,
            damping: 18,
          }}
        >
          {d}
        </motion.span>
      ))}
    </div>
  );
}
