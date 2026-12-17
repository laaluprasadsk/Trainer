"use client";
import { FormEvent, useState } from "react";
import { Check, Eye, EyeOff, KeyRound, ShieldCheck, X } from "lucide-react";
import { Notice, request } from "./ui/marketplace";

const RULES: { label: string; test: (p: string) => boolean }[] = [
  { label: "At least 12 characters", test: (p) => p.length >= 12 },
  {
    label: "Upper and lower case letters",
    test: (p) => /[a-z]/.test(p) && /[A-Z]/.test(p),
  },
  { label: "A number", test: (p) => /\d/.test(p) },
  { label: "A symbol (like ! @ # $)", test: (p) => /[^A-Za-z0-9]/.test(p) },
];
const LEVELS = [
  { label: "Too weak", color: "bg-red-500", text: "text-red-600" },
  { label: "Weak", color: "bg-orange-500", text: "text-orange-600" },
  { label: "Okay", color: "bg-amber-400", text: "text-amber-600" },
  { label: "Strong", color: "bg-emerald-500", text: "text-emerald-600" },
  { label: "Very strong", color: "bg-emerald-600", text: "text-emerald-700" },
];

export function PasswordInput({
  name,
  label,
  value,
  onChange,
  autoComplete,
}: {
  name: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <label className="field">
      {label}
      <span className="relative block">
        <input
          name={name}
          type={show ? "text" : "password"}
          required
          maxLength={128}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="!pr-11"
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? `Hide ${label}` : `Show ${label}`}
          className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </span>
    </label>
  );
}

export function PasswordSecurity() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [failure, setFailure] = useState("");
  const passed = RULES.filter((r) => r.test(next)).length;
  const score =
    next.length === 0 ? 0 : next.length >= 16 ? passed : Math.min(passed, 3);
  const level = LEVELS[score];
  const matches = confirm.length > 0 && confirm === next;
  const sameAsOld = next.length > 0 && next === current;
  const ready =
    current.length > 0 &&
    RULES[0].test(next) &&
    passed >= 3 &&
    matches &&
    !sameAsOld;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!ready) return;
    setBusy(true);
    setFailure("");
    setMessage("");
    try {
      const r = await request<{ message: string }>(
        "/api/auth/password",
        "POST",
        {
          currentPassword: current,
          password: next,
          confirmPassword: confirm,
        },
      );
      setMessage(r.message);
      setCurrent("");
      setNext("");
      setConfirm("");
    } catch (err) {
      setFailure(
        err instanceof Error ? err.message : "Unable to change password.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel">
      <div className="mb-6 flex items-start gap-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#050807] text-[#c6ff00]">
          <KeyRound className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-xl font-bold">Password & security</h2>
          <p className="text-sm text-slate-500">
            Changing your password signs you out on every other device.
          </p>
        </div>
      </div>
      <Notice error={failure} message={message} />
      <form onSubmit={submit} className="mt-4 grid gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <PasswordInput
            name="currentPassword"
            label="Current password"
            value={current}
            onChange={setCurrent}
            autoComplete="current-password"
          />
          <PasswordInput
            name="password"
            label="New password"
            value={next}
            onChange={setNext}
            autoComplete="new-password"
          />
          <div>
            <div className="flex gap-1.5" aria-hidden>
              {[1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className={`h-1.5 flex-1 rounded-full transition ${
                    next && i <= Math.max(score, 1)
                      ? level.color
                      : "bg-slate-200"
                  }`}
                />
              ))}
            </div>
            <p
              className={`mt-2 text-xs font-bold ${next ? level.text : "text-slate-400"}`}
            >
              {next ? `Strength: ${level.label}` : "Strength"}
            </p>
          </div>
          <PasswordInput
            name="confirmPassword"
            label="Confirm new password"
            value={confirm}
            onChange={setConfirm}
            autoComplete="new-password"
          />
          {confirm && !matches && (
            <p className="-mt-3 text-xs font-semibold text-red-600">
              Passwords don&apos;t match yet.
            </p>
          )}
          {sameAsOld && (
            <p className="-mt-3 text-xs font-semibold text-red-600">
              Pick a password different from your current one.
            </p>
          )}
        </div>
        <div className="flex flex-col justify-between gap-5 rounded-2xl bg-slate-50 p-5">
          <ul className="space-y-3 text-sm">
            {RULES.map((r) => {
              const ok = r.test(next);
              return (
                <li key={r.label} className="flex items-center gap-3">
                  <span
                    className={`grid h-5 w-5 place-items-center rounded-full ${
                      ok
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-200 text-slate-500"
                    }`}
                  >
                    {ok ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <X className="h-3 w-3" />
                    )}
                  </span>
                  <span className={ok ? "text-slate-900" : "text-slate-500"}>
                    {r.label}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="flex items-start gap-2 text-xs text-slate-500">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            Passwords are hashed with scrypt. Nobody at Trainrr can read yours.
          </p>
          <button className="button w-full" disabled={busy || !ready}>
            {busy ? "Updating…" : "Update password"}
          </button>
        </div>
      </form>
    </section>
  );
}
