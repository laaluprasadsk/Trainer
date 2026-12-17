"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Lock,
  Mail,
  Send,
  Smartphone,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import {
  Shell,
  Notice,
  request,
  useResource,
} from "@/components/ui/marketplace";
export default function VerificationPage() {
  const { data, error, loading, reload } = useResource<{
    email: string;
    phone: string;
    emailVerified: boolean;
    phoneVerified: boolean;
    phoneRequired: boolean;
  }>("/api/account/verification");
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [failure, setFailure] = useState("");
  const attemptedEmailToken = useRef(false);
  async function act(action: string, suppliedToken?: string) {
    setBusy(true);
    setFailure("");
    setMessage("");
    try {
      const token =
        suppliedToken ??
        new URLSearchParams(window.location.search).get("token");
      const r = await request<{ message: string }>(
        "/api/account/verification",
        "POST",
        { action, otp, token },
      );
      setMessage(r.message);
      if (action === "VERIFY_EMAIL")
        window.history.replaceState({}, "", "/verify-account");
      await reload();
    } catch (e) {
      setFailure(e instanceof Error ? e.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get("token");
    if (!token || attemptedEmailToken.current) return;
    attemptedEmailToken.current = true;
    void act("VERIFY_EMAIL", token);
    // The link token is consumed once. Re-running on render would show a false
    // already-used error, so this effect intentionally runs once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // While this tab waits, check quietly so tapping the link on another device
  // (e.g. a phone) flips this page to verified on its own.
  const waitingForEmail = !!data && !data.emailVerified;
  useEffect(() => {
    if (!waitingForEmail) return;
    let stopped = false;
    const check = async () => {
      if (stopped || document.visibilityState !== "visible") return;
      try {
        const s = await request<{ emailVerified: boolean }>(
          "/api/account/verification",
        );
        if (s.emailVerified && !stopped) {
          stopped = true;
          setFailure("");
          setMessage("Email verified.");
          await reload();
        }
      } catch {
        // Ignore a missed check; the next one will retry.
      }
    };
    const timer = window.setInterval(check, 4000);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
    };
  }, [waitingForEmail, reload]);
  const { user, refresh } = useAuth();
  const emailDone = !!data?.emailVerified;
  const phoneDone = !data?.phoneRequired || !!data?.phoneVerified;
  const allDone = !!data && emailDone && phoneDone;
  useEffect(() => {
    if (allDone && user && !user.verified) void refresh();
  }, [allDone, user, refresh]);
  const steps = [
    { label: "Create account", done: true },
    { label: "Confirm email", done: emailDone },
    ...(data?.phoneRequired
      ? [{ label: "Confirm mobile", done: !!data?.phoneVerified }]
      : []),
    {
      label: user?.role === "TRAINER" ? "Get approved" : "Book a session",
      done: false,
    },
  ];
  return (
    <Shell
      title="Account verification"
      subtitle="Keeps Trainrr safe for clients and trainers. Takes under a minute."
    >
      <div className="max-w-3xl space-y-6">
        <Notice
          error={failure || (message ? "" : error)}
          message={
            message && error ? `${message} Sign in to keep going.` : message
          }
        />
        {loading && !data && (
          <div className="h-48 animate-pulse rounded-3xl bg-slate-200/60" />
        )}
        {data && (
          <>
            <ol className="grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(0,1fr))]">
              {steps.map((s, i) => (
                <li
                  key={s.label}
                  className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold ${
                    s.done
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : "border-slate-200 bg-white text-slate-500"
                  }`}
                >
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-black ${
                      s.done
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {s.done ? <Check className="h-4 w-4" /> : i + 1}
                  </span>
                  {s.label}
                </li>
              ))}
            </ol>
            {allDone ? (
              <section className="relative overflow-hidden rounded-3xl bg-[#050807] p-8 text-white sm:p-10">
                <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#c6ff00]/20 blur-3xl" />
                <span className="grid h-16 w-16 place-items-center rounded-2xl bg-[#c6ff00] text-[#050807]">
                  <BadgeCheck className="h-9 w-9" />
                </span>
                <h2 className="mt-6 text-3xl font-black tracking-tight">
                  You&apos;re verified.
                </h2>
                <p className="mt-2 max-w-md text-white/70">
                  {user?.role === "TRAINER"
                    ? "Next, complete your profile and upload your certificates so our team can approve you."
                    : "You can now book sessions with any approved trainer on Trainrr."}
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href={
                      user?.role === "TRAINER"
                        ? "/dashboard/profile"
                        : "/trainers"
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-[#c6ff00] px-5 py-3 text-sm font-black text-[#050807]"
                  >
                    {user?.role === "TRAINER"
                      ? "Upload certificates"
                      : "Find a trainer"}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href={user?.role === "TRAINER" ? "/dashboard" : "/bookings"}
                    className="inline-flex items-center rounded-xl px-5 py-3 text-sm font-bold text-white ring-1 ring-white/25"
                  >
                    Go to dashboard
                  </Link>
                </div>
              </section>
            ) : null}
            <section className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-slate-200 bg-white p-6">
                <div className="flex items-start justify-between gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
                    <Mail className="h-5 w-5" />
                  </span>
                  <StatusPill done={emailDone} />
                </div>
                <h2 className="mt-4 font-bold">Email address</h2>
                <p className="mt-1 break-all text-sm text-slate-500">
                  {data.email}
                </p>
                {!emailDone && (
                  <>
                    <button
                      className="button mt-5 w-full"
                      disabled={busy}
                      onClick={() => act("SEND_EMAIL")}
                    >
                      <Send className="h-4 w-4" /> Send verification email
                    </button>
                    <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                      Tap the link on any device. This page updates by itself.
                    </p>
                  </>
                )}
              </div>
              <div className="rounded-3xl border border-slate-200 bg-white p-6">
                <div className="flex items-start justify-between gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
                    <Smartphone className="h-5 w-5" />
                  </span>
                  {data.phoneRequired ? (
                    <StatusPill done={!!data.phoneVerified} />
                  ) : (
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-500">
                      Not needed yet
                    </span>
                  )}
                </div>
                <h2 className="mt-4 font-bold">Mobile number</h2>
                <p className="mt-1 text-sm text-slate-500">{data.phone}</p>
                {data.phoneRequired && !data.phoneVerified && (
                  <div className="mt-5 space-y-3">
                    <button
                      className="nav-pill w-full"
                      disabled={busy}
                      onClick={() => act("SEND_PHONE")}
                    >
                      Send 6-digit code
                    </button>
                    <input
                      aria-label="Six-digit code"
                      placeholder="••••••"
                      className="block w-full rounded-xl border border-slate-300 p-3 text-center font-mono text-lg tracking-[0.5em]"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      value={otp}
                      pattern="[0-9]{6}"
                      onChange={(e) =>
                        setOtp(e.target.value.replace(/\D/g, ""))
                      }
                    />
                    <button
                      className="button w-full"
                      disabled={busy || otp.length !== 6}
                      onClick={() => act("VERIFY_PHONE")}
                    >
                      Verify mobile
                    </button>
                  </div>
                )}
                {!data.phoneRequired && (
                  <p className="mt-5 text-xs text-slate-500">
                    We use your number for session reminders. SMS verification
                    switches on later.
                  </p>
                )}
              </div>
            </section>
            <p className="flex items-center gap-2 text-xs text-slate-500">
              <Lock className="h-3.5 w-3.5" /> Links expire in 30 minutes and
              work once. Never share them with anyone.
            </p>
          </>
        )}
      </div>
    </Shell>
  );
}
function StatusPill({ done }: { done: boolean }) {
  return done ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
      <Check className="h-3.5 w-3.5" /> Verified
    </span>
  ) : (
    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-800">
      Pending
    </span>
  );
}
