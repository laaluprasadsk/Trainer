"use client";
import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { Dumbbell, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { Navbar } from "./layout/Navbar";
import { request, Notice } from "./ui/marketplace";
import { AuthUser, useAuth } from "@/lib/auth-context";
import { PHONE_COUNTRIES, phoneProblem } from "@/lib/phone";
export function AuthForm({
  mode,
}: {
  mode: "login" | "register" | "forgot" | "reset";
}) {
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [role, setRole] = useState<"CLIENT" | "TRAINER">("CLIENT");
  const [countryCode, setCountryCode] = useState("+91");
  const [nationalPhone, setNationalPhone] = useState("");
  const phoneError =
    nationalPhone.replace(/\D/g, "").length >= (countryCode === "+91" ? 10 : 8)
      ? phoneProblem(countryCode, nationalPhone)
      : "";
  useEffect(() => {
    // "Join as a trainer" links arrive with ?role=trainer.
    if (new URLSearchParams(window.location.search).get("role") === "trainer")
      queueMicrotask(() => setRole("TRAINER"));
  }, []);
  const { login } = useAuth();
  const router = useRouter();
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const form = Object.fromEntries(new FormData(e.currentTarget));
    if (mode === "register") {
      const problem = phoneProblem(countryCode, nationalPhone);
      if (problem) {
        setError(problem);
        setBusy(false);
        return;
      }
    }
    if (
      (mode === "register" || mode === "reset") &&
      form.password !== form.confirmPassword
    ) {
      setError("Passwords do not match.");
      setBusy(false);
      return;
    }
    try {
      const result = await request<{ user?: AuthUser; message?: string }>(
        `/api/auth/${mode}`,
        "POST",
        {
          ...form,
          ...(mode === "reset"
            ? {
                token: new URLSearchParams(window.location.search).get("token"),
              }
            : {}),
        },
      );
      if (result.user) {
        login(result.user);
        const requested = new URLSearchParams(window.location.search).get(
          "next",
        );
        const safeRequested =
          requested?.startsWith("/") && !requested.startsWith("//")
            ? requested
            : "";
        router.push(
          mode === "register"
            ? "/verify-account"
            : safeRequested ||
                (result.user.role === "TRAINER"
                  ? "/dashboard"
                  : result.user.role === "ADMIN"
                    ? "/admin"
                    : "/bookings"),
        );
        router.refresh();
      } else setMessage(result.message || "Saved.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Navbar />
      <main className="max-w-lg mx-auto px-5 py-16">
        <p className="eyebrow">MAKE TIME FOR YOURSELF</p>
        <h1 className="text-4xl font-bold mb-3">
          {mode === "register"
            ? "Your next chapter."
            : mode === "login"
              ? "Welcome back."
              : mode === "forgot"
                ? "Forgot password?"
                : "Set a new password."}
        </h1>
        <p className="text-slate-500 mb-8">
          A stronger routine starts with the right support.
        </p>
        <form onSubmit={submit} className="panel space-y-5">
          <Notice error={error} message={message} />
          {mode === "register" && (
            <>
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="field">
                  First name
                  <input
                    name="firstName"
                    required
                    maxLength={80}
                    autoComplete="given-name"
                  />
                </label>
                <label className="field">
                  Last name
                  <input
                    name="lastName"
                    required
                    maxLength={80}
                    autoComplete="family-name"
                  />
                </label>
              </div>
              <div className="field">
                <span>Mobile number</span>
                <div className="flex gap-2">
                  <select
                    aria-label="Country code"
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="!w-auto shrink-0"
                  >
                    {PHONE_COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.flag} {c.code}
                      </option>
                    ))}
                  </select>
                  <input
                    aria-label="Mobile number"
                    type="tel"
                    inputMode="numeric"
                    required
                    placeholder={
                      countryCode === "+91" ? "98765 43210" : "Mobile number"
                    }
                    autoComplete="tel-national"
                    maxLength={15}
                    value={nationalPhone}
                    onChange={(e) =>
                      setNationalPhone(e.target.value.replace(/[^\d\s]/g, ""))
                    }
                    className={phoneError ? "!border-red-400" : ""}
                  />
                </div>
                <input
                  type="hidden"
                  name="phone"
                  value={`${countryCode}${nationalPhone.replace(/\D/g, "")}`}
                />
                {phoneError && (
                  <span className="text-xs font-semibold text-red-600">
                    {phoneError}
                  </span>
                )}
              </div>
              <fieldset>
                <legend className="mb-2 text-sm font-semibold">
                  I want to
                </legend>
                <input type="hidden" name="role" value={role} />
                <div className="grid gap-3 sm:grid-cols-2">
                  {(
                    [
                      [
                        "CLIENT",
                        "Find a trainer",
                        "Book verified coaches",
                        Search,
                      ],
                      [
                        "TRAINER",
                        "Join as a trainer",
                        "Get clients and get paid",
                        Dumbbell,
                      ],
                    ] as const
                  ).map(([value, title, hint, Icon]) => (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={role === value}
                      onClick={() => setRole(value)}
                      className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition ${
                        role === value
                          ? "border-[#050807] bg-[#050807] text-white"
                          : "border-slate-200 bg-white hover:border-slate-400"
                      }`}
                    >
                      <Icon
                        className={`mt-0.5 h-5 w-5 shrink-0 ${role === value ? "text-[#c6ff00]" : "text-slate-500"}`}
                      />
                      <span>
                        <span className="block text-sm font-bold">{title}</span>
                        <span
                          className={`block text-xs ${role === value ? "text-white/60" : "text-slate-500"}`}
                        >
                          {hint}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
                {role === "TRAINER" && (
                  <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900">
                    Next you&apos;ll upload your certificates and ID. Your
                    trainer dashboard unlocks once our team approves them.
                  </p>
                )}
              </fieldset>
            </>
          )}
          {mode !== "reset" && (
            <label className="field">
              Email
              <input name="email" type="email" required autoComplete="email" />
            </label>
          )}
          {mode !== "forgot" && (
            <>
              <label className="field">
                Password
                <span className="flex gap-2">
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={mode === "login" ? 1 : 12}
                    maxLength={128}
                    autoComplete={
                      mode === "login" ? "current-password" : "new-password"
                    }
                  />
                  <button
                    type="button"
                    className="nav-pill shrink-0"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((value) => !value)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </span>
                {mode !== "login" && (
                  <span className="text-xs text-slate-500">
                    Use 12 to 128 characters.
                  </span>
                )}
              </label>
              {(mode === "register" || mode === "reset") && (
                <label className="field">
                  Confirm password
                  <span className="flex gap-2">
                    <input
                      name="confirmPassword"
                      type={showConfirm ? "text" : "password"}
                      required
                      minLength={12}
                      maxLength={128}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="nav-pill shrink-0"
                      aria-label={
                        showConfirm
                          ? "Hide confirmed password"
                          : "Show confirmed password"
                      }
                      aria-pressed={showConfirm}
                      onClick={() => setShowConfirm((value) => !value)}
                    >
                      {showConfirm ? "Hide" : "Show"}
                    </button>
                  </span>
                </label>
              )}
            </>
          )}
          {mode === "register" && (
            <p className="text-xs leading-5 text-slate-500">
              By creating an account, you agree to the{" "}
              <Link className="underline" href="/terms">
                Terms of Service
              </Link>{" "}
              and acknowledge the{" "}
              <Link className="underline" href="/privacy">
                Privacy Policy
              </Link>
              .
            </p>
          )}
          <button disabled={busy} className="button w-full">
            {busy
              ? "Please wait…"
              : mode === "login"
                ? "Sign in"
                : mode === "register"
                  ? "Create account"
                  : mode === "forgot"
                    ? "Send reset link"
                    : "Reset password"}
          </button>
          <div className="flex flex-wrap justify-between text-sm gap-4">
            <Link href={mode === "register" ? "/login" : "/register"}>
              {mode === "register"
                ? "Already a member? Sign in"
                : "Create an account"}
            </Link>
            <Link href="/forgot-password">Forgot password?</Link>
          </div>
        </form>
      </main>
    </>
  );
}
