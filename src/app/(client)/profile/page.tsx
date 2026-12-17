"use client";
import { AvatarUpload } from "@/components/AvatarUpload";
import { FormEvent, KeyboardEvent, useState } from "react";
import Link from "next/link";
import { Database, Mail, Plus, X } from "lucide-react";
import { SERVICE_AREAS, isServiceArea } from "@/lib/service-areas";
import {
  Shell,
  Notice,
  request,
  useResource,
} from "@/components/ui/marketplace";

type Profile = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  defaultLocationName: string;
  fitnessGoals: string[];
};
const GOAL_IDEAS = [
  "Fat loss",
  "Build muscle",
  "Strength",
  "Mobility",
  "Endurance",
  "Posture",
  "Sports performance",
  "Post-injury recovery",
];

function ProfileForm({
  profile,
  onSaved,
}: {
  profile: Profile;
  onSaved: (p: Profile) => void;
}) {
  const [form, setForm] = useState(profile);
  const [goalDraft, setGoalDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [failure, setFailure] = useState("");
  const set = (k: keyof Profile) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));
  const addGoal = (g: string) => {
    const goal = g.trim();
    if (!goal || form.fitnessGoals.length >= 12) return;
    if (form.fitnessGoals.some((x) => x.toLowerCase() === goal.toLowerCase()))
      return;
    setForm((f) => ({ ...f, fitnessGoals: [...f.fitnessGoals, goal] }));
    setGoalDraft("");
  };
  const removeGoal = (g: string) =>
    setForm((f) => ({
      ...f,
      fitnessGoals: f.fitnessGoals.filter((x) => x !== g),
    }));
  const checks = [
    !!form.firstName && !!form.lastName,
    !!form.phone,
    !!form.defaultLocationName,
    form.fitnessGoals.length > 0,
  ];
  const completeness = Math.round(
    ((checks.filter(Boolean).length + 1) / (checks.length + 1)) * 100,
  );
  const dirty = JSON.stringify(form) !== JSON.stringify(profile);

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFailure("");
    setMessage("");
    try {
      const saved = await request<{ profile: Profile }>(
        "/api/client/profile",
        "POST",
        {
          firstName: form.firstName,
          lastName: form.lastName,
          phone: form.phone,
          defaultLocationName: form.defaultLocationName,
          fitnessGoals: form.fitnessGoals,
        },
      );
      onSaved(saved.profile);
      setForm(saved.profile);
      setMessage("Profile saved.");
    } catch (err) {
      setFailure(err instanceof Error ? err.message : "Unable to save.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="panel mb-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">Personal details</h2>
          <p className="text-sm text-slate-500">
            Trainers see your name and goals when you book.
          </p>
        </div>
        <div className="w-full max-w-[220px]">
          <div className="flex justify-between text-xs font-bold">
            <span>Profile strength</span>
            <span className="text-emerald-700">{completeness}%</span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-slate-200">
            <div
              className="h-2 rounded-full bg-gradient-to-r from-emerald-500 to-[#9be600] transition-all"
              style={{ width: `${completeness}%` }}
            />
          </div>
        </div>
      </div>
      <Notice error={failure} message={message} />
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="field">
          First name
          <input
            required
            maxLength={80}
            autoComplete="given-name"
            value={form.firstName}
            onChange={set("firstName")}
          />
        </label>
        <label className="field">
          Last name
          <input
            required
            maxLength={80}
            autoComplete="family-name"
            value={form.lastName}
            onChange={set("lastName")}
          />
        </label>
        <label className="field">
          Mobile number
          <input
            required
            type="tel"
            maxLength={30}
            autoComplete="tel"
            value={form.phone}
            onChange={set("phone")}
          />
        </label>
        <label className="field">
          Your area
          <select
            value={form.defaultLocationName}
            onChange={set("defaultLocationName")}
          >
            <option value="">Choose the area nearest to you</option>
            {form.defaultLocationName &&
              !isServiceArea(form.defaultLocationName) && (
                <option value={form.defaultLocationName}>
                  {form.defaultLocationName}
                </option>
              )}
            {SERVICE_AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </label>
        <label className="field sm:col-span-2">
          <span className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-slate-400" /> Account email
          </span>
          <input
            value={form.email}
            disabled
            className="!bg-slate-50 !text-slate-500"
          />
        </label>
      </div>
      <div>
        <p className="text-sm font-semibold">
          Fitness goals{" "}
          <span className="font-normal text-slate-400">
            ({form.fitnessGoals.length}/12)
          </span>
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {form.fitnessGoals.map((g) => (
            <span
              key={g}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#050807] py-1.5 pl-3 pr-1.5 text-sm font-semibold text-white"
            >
              {g}
              <button
                type="button"
                aria-label={`Remove ${g}`}
                onClick={() => removeGoal(g)}
                className="grid h-5 w-5 place-items-center rounded-full hover:bg-white/20"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
          <input
            aria-label="Add a fitness goal"
            placeholder="Type a goal and press Enter"
            value={goalDraft}
            maxLength={80}
            onChange={(e) => setGoalDraft(e.target.value)}
            onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
              if (e.key === "Enter" || e.key === ",") {
                e.preventDefault();
                addGoal(goalDraft);
              }
            }}
            className="min-w-[200px] flex-1 rounded-full border border-slate-300 px-4 py-1.5 text-sm"
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {GOAL_IDEAS.filter(
            (g) =>
              !form.fitnessGoals.some(
                (x) => x.toLowerCase() === g.toLowerCase(),
              ),
          ).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => addGoal(g)}
              className="inline-flex items-center gap-1 rounded-full border border-dashed border-slate-300 px-3 py-1 text-xs font-semibold text-slate-600 hover:border-emerald-500 hover:text-emerald-700"
            >
              <Plus className="h-3 w-3" /> {g}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
        {dirty && (
          <span className="text-xs font-semibold text-amber-600">
            Unsaved changes
          </span>
        )}
        <button
          type="button"
          className="nav-pill"
          disabled={!dirty || busy}
          onClick={() => setForm(profile)}
        >
          Discard
        </button>
        <button disabled={busy || !dirty} className="button">
          {busy ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}

export default function Page() {
  const { data, error, loading, setData } = useResource<{ profile: Profile }>(
    "/api/client/profile",
  );
  return (
    <Shell title="Your profile" subtitle="Your details and training goals.">
      <Notice error={error} />
      <AvatarUpload />
      {loading && !data ? (
        <div className="panel mb-6 h-72 animate-pulse bg-slate-100" />
      ) : (
        data && (
          <ProfileForm
            key={JSON.stringify(data.profile)}
            profile={data.profile}
            onSaved={(profile) => setData({ profile })}
          />
        )
      )}
      <section className="panel mt-6 flex flex-wrap items-start gap-4 text-sm text-slate-600">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-slate-100 text-slate-600">
          <Database className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold text-slate-900">Your data</h2>
          <p className="mt-1">
            Ask for an email change, a copy of your data or a correction. You
            can delete your account yourself under Password &amp; security. Some
            booking and payment records are kept for legal, accounting and
            dispute reasons.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/contact" className="nav-pill">
              Submit a data request
            </Link>
            <Link href="/security" className="nav-pill">
              Delete my account
            </Link>
            <Link href="/privacy" className="nav-pill">
              Privacy information
            </Link>
          </div>
        </div>
      </section>
    </Shell>
  );
}
