"use client";
import { useCallback, useEffect, useState, ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Clock,
  FileCheck2,
  KeyRound,
  Lock,
  MailCheck,
  CalendarDays,
  LayoutDashboard,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserRound,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { useAuth } from "@/lib/auth-context";
export async function request<T>(
  url: string,
  method = "GET",
  data?: unknown,
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: data ? { "Content-Type": "application/json" } : undefined,
      body: data ? JSON.stringify(data) : undefined,
    });
  } catch {
    // Browsers report dropped connections as "Load failed" / "Failed to fetch".
    throw new Error(
      "Couldn't reach Trainrr. Check your internet connection and try again.",
    );
  }
  const json = await res.json().catch(() => ({
    success: false,
    error: "Something went wrong on our side. Please try again.",
  }));
  if (!res.ok || json.success === false)
    throw new Error(json.error || "Unable to complete the request.");
  return json as T;
}
export function useResource<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const d = await request<T>(url);
      setData(d);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load.");
    } finally {
      setLoading(false);
    }
  }, [url]);
  useEffect(() => {
    const controller = new AbortController();
    queueMicrotask(() => setLoading(true));
    request<T>(url)
      .then((d) => {
        if (!controller.signal.aborted) {
          setData(d);
          setError("");
        }
      })
      .catch((e) => {
        if (!controller.signal.aborted)
          setError(e instanceof Error ? e.message : "Unable to load.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [url]);
  return { data, error, loading, reload, setData };
}
export function Notice({
  error,
  message,
}: {
  error?: string;
  message?: string;
}) {
  return error || message ? (
    <p
      role={error ? "alert" : "status"}
      className={`rounded-xl border p-4 text-sm ${error ? "border-red-200 bg-red-50 text-red-800" : "border-emerald-200 bg-emerald-50 text-emerald-900"}`}
    >
      {error || message}
    </p>
  ) : null;
}
type NavItem = { href: string; label: string; icon: LucideIcon };
const NAV: Record<"CLIENT" | "TRAINER" | "ADMIN", NavItem[]> = {
  CLIENT: [
    { href: "/bookings", label: "My sessions", icon: CalendarDays },
    { href: "/trainers", label: "Find trainers", icon: Search },
    { href: "/profile", label: "Profile", icon: UserRound },
    { href: "/security", label: "Password & security", icon: KeyRound },
    { href: "/verify-account", label: "Verification", icon: ShieldCheck },
  ],
  TRAINER: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/schedule", label: "Availability", icon: CalendarDays },
    { href: "/dashboard/requests", label: "Clients & notes", icon: Users },
    { href: "/dashboard/payouts", label: "Earnings", icon: Wallet },
    {
      href: "/dashboard/profile",
      label: "Profile & documents",
      icon: UserRound,
    },
    { href: "/security", label: "Password & security", icon: KeyRound },
    { href: "/verify-account", label: "Verification", icon: ShieldCheck },
  ],
  ADMIN: [
    { href: "/admin", label: "Operations", icon: LayoutDashboard },
    { href: "/security", label: "Password & security", icon: KeyRound },
  ],
};
const ROLE_LABEL = { CLIENT: "Client", TRAINER: "Trainer", ADMIN: "Admin" };
export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}
export function Avatar({
  name,
  src,
  size = 44,
  alt = "",
}: {
  name: string;
  src?: string | null;
  size?: number;
  alt?: string;
}) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      className="shrink-0 rounded-full object-cover ring-2 ring-[#c6ff00]/70"
      style={{ width: size, height: size }}
    />
  ) : (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-full bg-[#c6ff00] font-black text-[#050807]"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {initials(name) || "T"}
    </span>
  );
}
export function Shell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const { user } = useAuth();
  const pathname = usePathname();
  const items = NAV[user?.role || "CLIENT"];
  // Trainers only get the full dashboard after their documents are approved.
  // Everyone confirms their email first; trainers then need approved documents.
  const emailLocked =
    !!user && user.role !== "ADMIN" && user.emailVerified === false;
  const locked =
    emailLocked ||
    (user?.role === "TRAINER" && user.trainerStatus !== "APPROVED");
  const open = (href: string) =>
    !locked ||
    href === "/verify-account" ||
    (!emailLocked && (href === "/dashboard/profile" || href === "/security"));
  const gated = locked && !open(pathname);
  const active = (href: string) =>
    pathname === href ||
    (href !== "/dashboard" && pathname.startsWith(`${href}/`));
  return (
    <>
      <Navbar />
      <div className="mx-auto flex w-full max-w-7xl gap-8 px-4 pb-20 pt-6 sm:px-8 lg:pt-10">
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-28 space-y-4">
            {user && (
              <div className="overflow-hidden rounded-3xl bg-[#050807] p-5 text-white shadow-xl shadow-emerald-950/10">
                <div className="flex items-center gap-3">
                  <Avatar name={user.name} src={user.avatarUrl} />
                  <div className="min-w-0">
                    <p className="truncate font-bold">{user.name}</p>
                    <p className="text-xs text-white/60">
                      {ROLE_LABEL[user.role]} account
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {user.verified ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#c6ff00] px-2.5 py-1 text-[11px] font-bold text-[#050807]">
                      <BadgeCheck className="h-3.5 w-3.5" /> Verified
                    </span>
                  ) : (
                    <Link
                      href="/verify-account"
                      className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-1 text-[11px] font-bold text-amber-300 ring-1 ring-amber-300/40"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" /> Verify account
                    </Link>
                  )}
                </div>
              </div>
            )}
            <nav
              aria-label="Dashboard"
              className="rounded-3xl border border-slate-200 bg-white p-2"
            >
              {items.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={active(href) ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                    !open(href) ? "opacity-50 " : ""
                  }${
                    active(href)
                      ? "bg-[#050807] text-white"
                      : "text-slate-600 hover:bg-emerald-50 hover:text-slate-900"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${active(href) ? "text-[#c6ff00]" : ""}`}
                  />
                  <span className="flex-1">{label}</span>
                  {!open(href) && <Lock className="h-3.5 w-3.5" />}
                </Link>
              ))}
            </nav>
          </div>
        </aside>
        <main className="min-w-0 flex-1">
          <nav
            aria-label="Dashboard"
            className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden"
          >
            {items.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={active(href) ? "page" : undefined}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${
                  active(href)
                    ? "border-[#050807] bg-[#050807] text-white"
                    : "border-slate-200 bg-white text-slate-600"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
          </nav>
          {locked && !gated && pathname === "/dashboard/profile" && (
            <TrainerApplicationBanner status={user?.trainerStatus} />
          )}
          {user && !user.verified && pathname !== "/verify-account" && (
            <Link
              href="/verify-account"
              className="mb-6 flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
            >
              <ShieldAlert className="h-5 w-5 shrink-0" />
              <span className="flex-1">
                Verify your account to book sessions and get paid.
              </span>
              <span className="font-bold">Verify now →</span>
            </Link>
          )}
          <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">YOUR TRAINRR SPACE</p>
              <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                {title}
              </h1>
              {subtitle && <p className="mt-2 text-slate-600">{subtitle}</p>}
            </div>
            {actions}
          </header>
          {gated ? (
            emailLocked ? (
              <EmailGate email={user?.email} />
            ) : (
              <TrainerGate status={user?.trainerStatus} />
            )
          ) : (
            children
          )}
        </main>
      </div>
    </>
  );
}
const GATE_COPY = {
  UNVERIFIED: {
    title: "Submit your documents to unlock your dashboard",
    body: "Upload your trainer certificates and a government ID (Aadhaar, PAN or passport) in Profile & documents. Fill in your location, training modes and price too. Our team reviews every application before trainers can take bookings.",
    cta: "Upload documents",
  },
  PENDING: {
    title: "Your application is under review",
    body: "Thanks! We're checking your documents. You'll get an email once you're approved, usually within 24 to 48 hours. Your bookings, availability and earnings unlock right after.",
    cta: "View or add documents",
  },
  REJECTED: {
    title: "Your application needs changes",
    body: "Our team couldn't approve your documents yet. Open Profile & documents to read the review note, then upload a clearer or valid certificate.",
    cta: "Fix and resubmit",
  },
} as const;
function gateCopy(status?: string | null) {
  return (
    GATE_COPY[(status as keyof typeof GATE_COPY) || "UNVERIFIED"] ??
    GATE_COPY.UNVERIFIED
  );
}
function EmailGate({ email }: { email?: string }) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-[#050807] p-8 text-white sm:p-10">
      <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#c6ff00]/15 blur-3xl" />
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#c6ff00] text-[#050807]">
        <MailCheck className="h-7 w-7" />
      </span>
      <h2 className="mt-6 max-w-xl text-2xl font-black tracking-tight sm:text-3xl">
        Confirm your email to continue
      </h2>
      <p className="mt-3 max-w-xl text-white/70">
        We sent a secure link to{" "}
        <span className="font-bold text-white">{email}</span>. Tap it on any
        device and this page unlocks. Check spam if you can&apos;t find it.
      </p>
      <Link
        href="/verify-account"
        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#c6ff00] px-5 py-3 text-sm font-black text-[#050807]"
      >
        Verify email <ArrowRight className="h-4 w-4" />
      </Link>
    </section>
  );
}
function TrainerGate({ status }: { status?: string | null }) {
  const copy = gateCopy(status);
  const steps = [
    { label: "Create account", done: true },
    { label: "Upload certificates & ID", done: status === "PENDING" },
    { label: "Trainrr review", done: false },
    { label: "Dashboard unlocked", done: false },
  ];
  return (
    <section className="relative overflow-hidden rounded-3xl bg-[#050807] p-8 text-white sm:p-10">
      <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#c6ff00]/15 blur-3xl" />
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#c6ff00] text-[#050807]">
        {status === "PENDING" ? (
          <Clock className="h-7 w-7" />
        ) : (
          <FileCheck2 className="h-7 w-7" />
        )}
      </span>
      <h2 className="mt-6 max-w-xl text-2xl font-black tracking-tight sm:text-3xl">
        {copy.title}
      </h2>
      <p className="mt-3 max-w-xl text-white/70">{copy.body}</p>
      <ol className="mt-8 grid gap-3 sm:grid-cols-4">
        {steps.map((s, i) => (
          <li
            key={s.label}
            className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold ring-1 ${
              s.done ? "bg-[#c6ff00]/10 ring-[#c6ff00]/40" : "ring-white/15"
            }`}
          >
            <span
              className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-black ${
                s.done ? "bg-[#c6ff00] text-[#050807]" : "bg-white/10"
              }`}
            >
              {s.done ? <Check className="h-4 w-4" /> : i + 1}
            </span>
            {s.label}
          </li>
        ))}
      </ol>
      <Link
        href="/dashboard/profile"
        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#c6ff00] px-5 py-3 text-sm font-black text-[#050807]"
      >
        {copy.cta} <ArrowRight className="h-4 w-4" />
      </Link>
    </section>
  );
}
function TrainerApplicationBanner({ status }: { status?: string | null }) {
  const copy = gateCopy(status);
  return (
    <div className="mb-6 flex items-start gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
      {status === "PENDING" ? (
        <Clock className="mt-0.5 h-5 w-5 shrink-0" />
      ) : (
        <FileCheck2 className="mt-0.5 h-5 w-5 shrink-0" />
      )}
      <div>
        <p className="font-bold">{copy.title}</p>
        <p className="mt-1 text-emerald-900/80">
          {status === "PENDING"
            ? "You can still add more documents below while you wait."
            : "Scroll to the Certification hub below. Add each certificate and your ID as separate documents, with title, issuer and issue date, then press Save profile."}
        </p>
      </div>
    </div>
  );
}
export function Empty({
  children,
  icon: Icon,
}: {
  children: ReactNode;
  icon?: LucideIcon;
}) {
  return (
    <div className="panel flex flex-col items-center py-14 text-center text-slate-500">
      {Icon && (
        <span className="mb-5 grid h-16 w-16 place-items-center rounded-3xl bg-[#050807] text-[#c6ff00] shadow-lg shadow-emerald-950/10">
          <Icon className="h-7 w-7" />
        </span>
      )}
      {children}
    </div>
  );
}
const humanize = (v: string) =>
  /^[A-Z_]+$/.test(v)
    ? v.charAt(0) + v.slice(1).toLowerCase().replaceAll("_", " ")
    : v;
export function Metrics({ items }: { items: Record<string, string | number> }) {
  const entries = Object.entries(items);
  if (!entries.length)
    return (
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-3xl bg-slate-200/60"
          />
        ))}
      </div>
    );
  return (
    <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
      {entries.map(([rawLabel, value], i) => {
        const inr = rawLabel.endsWith(" (INR)");
        const label = inr ? rawLabel.slice(0, -6) : rawLabel;
        const shown = inr
          ? money(value)
          : typeof value === "string"
            ? humanize(value)
            : value;
        const hero = i === 0;
        return (
          <div
            key={rawLabel}
            className={`relative min-w-0 overflow-hidden rounded-3xl p-5 ${
              hero
                ? "bg-[#050807] text-white"
                : "border border-slate-200 bg-white"
            }`}
          >
            {hero && (
              <span className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#c6ff00]/25 blur-2xl" />
            )}
            <p
              className={`text-xs font-bold uppercase tracking-wider ${hero ? "text-white/60" : "text-slate-500"}`}
            >
              {label}
            </p>
            <p
              className={`mt-3 break-words font-black tracking-tight ${
                typeof shown === "number" || inr ? "text-3xl" : "text-lg"
              } ${hero ? "text-[#c6ff00]" : ""}`}
            >
              {shown}
            </p>
          </div>
        );
      })}
    </div>
  );
}
export const money = (value: number | string) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value));
