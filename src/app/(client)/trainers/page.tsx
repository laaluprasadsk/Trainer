"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { BadgeCheck, ChevronDown, SlidersHorizontal } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  Empty,
  Notice,
  Shell,
  initials,
  money,
  useResource,
} from "@/components/ui/marketplace";
import { useAuth } from "@/lib/auth-context";
import { SERVICE_AREAS } from "@/lib/service-areas";
import { rateFor } from "@/lib/booking-domain";
import {
  SESSION_MODES,
  goalBlob,
  goalPlate,
  modeLabel,
  properName,
  slotLabel,
} from "@/lib/format";

const SPECIALIZATIONS = [
  "Strength & Conditioning",
  "Hypertrophy",
  "Fat Loss",
  "Calisthenics",
  "Post-Rehab",
  "Yoga",
];

type Trainer = {
  id: string;
  slug: string;
  avatarUrl: string | null;
  firstName: string;
  lastName: string;
  bio: string | null;
  homeLocationName: string;
  specializations: string[];
  acceptedSessionModes: string[];
  hourlyRate: number;
  ratingAvg: number;
  ratingCount: number;
  yearsExperience: number;
  availableSlotsCount: number;
  nextAvailableAt: string | null;
};

function todayInKolkata() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function TrainerDirectory() {
  const router = useRouter();
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const { data, error, loading } = useResource<{ trainers: Trainer[] }>(
    `/api/trainers/search${query ? `?${query}` : ""}`,
  );

  function filter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = new URLSearchParams();
    for (const [key, value] of new FormData(event.currentTarget)) {
      const normalized = String(value).trim();
      if (normalized) next.set(key, normalized);
    }
    router.push(`/trainers${next.size ? `?${next}` : ""}`);
  }

  const advancedCount = [
    "mode",
    "maxPrice",
    "rating",
    "experience",
    "date",
    "time",
  ].filter((k) => searchParams.get(k)).length +
    (searchParams.get("sort") && searchParams.get("sort") !== "recommended"
      ? 1
      : 0);
  const intro =
    "Every coach here has had their certificates and ID checked. Prices and open slots are live.";
  const content = (
    <>
      <form
        key={query}
        onSubmit={filter}
        className="mb-8 rounded-3xl bg-white p-5 ring-1 ring-rubber/10 sm:p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_auto]">
          <label className="field">
            Name or keyword
            <input
              name="q"
              placeholder="Search trainers"
              defaultValue={searchParams.get("q") || ""}
            />
          </label>
          <label className="field">
            Area
            <select
              name="location"
              defaultValue={searchParams.get("location") || ""}
            >
              <option value="">All areas</option>
              {SERVICE_AREAS.map((area) => (
                <option key={area} value={area}>
                  {area.replace(", Bengaluru", "")}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Goal
            <select
              name="specialization"
              defaultValue={searchParams.get("specialization") || ""}
            >
              <option value="">All goals</option>
              {SPECIALIZATIONS.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
          <div className="flex items-end">
            <button disabled={loading} className="button w-full lg:w-auto">
              {loading ? "Searching…" : "Search"}
            </button>
          </div>
        </div>
        <details
          className="group mt-4"
          open={advancedCount > 0 ? true : undefined}
        >
          <summary className="inline-flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-steel hover:text-rubber [&::-webkit-details-marker]:hidden">
            <SlidersHorizontal className="h-4 w-4" />
            More filters
            {advancedCount > 0 && (
              <span className="rounded-full bg-rubber px-2 py-0.5 text-xs text-chalk">
                {advancedCount}
              </span>
            )}
            <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
          </summary>
          <div className="mt-4 grid gap-4 border-t border-rubber/10 pt-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="field">
              Training method
              <select name="mode" defaultValue={searchParams.get("mode") || ""}>
                <option value="">All methods</option>
                {SESSION_MODES.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Max price per hour (₹)
              <input
                name="maxPrice"
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                defaultValue={searchParams.get("maxPrice") || ""}
              />
            </label>
            <label className="field">
              Minimum rating
              <select name="rating" defaultValue={searchParams.get("rating") || ""}>
                <option value="">Any rating</option>
                <option value="4">4 stars and up</option>
                <option value="4.5">4.5 stars and up</option>
              </select>
            </label>
            <label className="field">
              Minimum years of experience
              <input
                name="experience"
                type="number"
                min="0"
                max="80"
                step="1"
                inputMode="numeric"
                defaultValue={searchParams.get("experience") || ""}
              />
            </label>
            <label className="field">
              Free on (IST)
              <input
                name="date"
                type="date"
                min={todayInKolkata()}
                defaultValue={searchParams.get("date") || ""}
              />
            </label>
            <label className="field">
              Free at (IST)
              <input
                name="time"
                type="time"
                defaultValue={searchParams.get("time") || ""}
              />
            </label>
            <label className="field">
              Sort by
              <select
                name="sort"
                defaultValue={searchParams.get("sort") || "recommended"}
              >
                <option value="recommended">Recommended</option>
                <option value="rating">Rating</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="experience">Experience</option>
                <option value="availability">Earliest availability</option>
              </select>
            </label>
            <div className="flex items-end">
              <Link href="/trainers" className="nav-pill w-full text-center">
                Clear all filters
              </Link>
            </div>
          </div>
        </details>
      </form>
      <Notice error={error} />
      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-96 animate-pulse rounded-3xl bg-chalk-deep" />
          ))}
        </div>
      ) : data?.trainers.length ? (
        <>
          <p aria-live="polite" className="mb-4 text-sm text-steel">
            {data.trainers.length} verified trainer
            {data.trainers.length === 1 ? "" : "s"}
          </p>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.trainers.map((trainer) => {
              const name = properName(`${trainer.firstName} ${trainer.lastName}`);
              const lead = trainer.specializations[0] ?? "";
              return (
                <article
                  key={trainer.id}
                  className="group relative flex flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-rubber/10 transition hover:-translate-y-0.5 hover:shadow-[0_24px_48px_-28px_rgba(30,36,33,0.45)]"
                >
                  <div className="relative flex items-end justify-between gap-3 bg-rubber p-5 text-chalk">
                    <span
                      aria-hidden
                      className={`absolute -right-8 -top-10 h-32 w-32 rounded-full opacity-90 ${goalBlob(lead)}`}
                    />
                    {trainer.avatarUrl ? (
                      <Image
                        src={trainer.avatarUrl}
                        alt=""
                        width={72}
                        height={72}
                        unoptimized
                        className="relative h-[72px] w-[72px] rounded-2xl object-cover ring-2 ring-chalk/20"
                      />
                    ) : (
                      <span
                        aria-hidden
                        className="relative grid h-[72px] w-[72px] place-items-center rounded-2xl bg-chalk/10 font-display text-4xl font-black text-bolt"
                      >
                        {initials(name)}
                      </span>
                    )}
                    <span className="relative inline-flex items-center gap-1 rounded-full bg-bolt px-2.5 py-1 text-xs font-bold text-rubber">
                      <BadgeCheck className="h-3.5 w-3.5" /> Verified
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-4 p-5">
                    <div>
                      <h2 className="text-3xl uppercase">{name}</h2>
                      <p className="mt-1 text-sm text-steel">
                        {trainer.homeLocationName.replace(", Bengaluru", "")}
                        {" · "}
                        {trainer.yearsExperience} yrs coaching
                        {" · "}
                        {trainer.ratingCount
                          ? `★ ${trainer.ratingAvg.toFixed(1)} (${trainer.ratingCount})`
                          : "New on Trainrr"}
                      </p>
                    </div>
                    {trainer.bio && (
                      <p className="line-clamp-2 text-sm leading-relaxed text-steel">
                        {trainer.bio}
                      </p>
                    )}
                    <ul className="flex flex-wrap gap-2">
                      {trainer.specializations.map((value) => (
                        <li
                          key={value}
                          className="inline-flex items-center gap-1.5 rounded-full bg-chalk px-3 py-1 text-xs font-semibold"
                        >
                          <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${goalPlate(value)}`} />
                          {value}
                        </li>
                      ))}
                    </ul>
                    {trainer.acceptedSessionModes.length > 0 && (
                      <p className="text-sm text-steel">
                        {trainer.acceptedSessionModes.map(modeLabel).join(", ")}
                      </p>
                    )}
                    <p className="text-sm font-semibold">
                      {trainer.nextAvailableAt
                        ? `Next free: ${slotLabel(trainer.nextAvailableAt)}`
                        : "No open slots yet"}
                    </p>
                    <div className="mt-auto flex items-center justify-between gap-4 border-t border-rubber/10 pt-4">
                      <p className="whitespace-nowrap">
                        <span className="font-display text-3xl font-black">
                          {money(trainer.hourlyRate).replace(".00", "")}
                        </span>
                        <span className="text-sm text-steel"> /hour</span>
                        {trainer.acceptedSessionModes.includes("ONLINE") && (
                          <span className="block text-xs text-steel">
                            Online {money(rateFor(trainer.hourlyRate, "ONLINE")).replace(".00", "")}
                          </span>
                        )}
                      </p>
                      <Link
                        href={`/trainers/${trainer.slug}`}
                        className="button whitespace-nowrap after:absolute after:inset-0"
                      >
                        View & book
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      ) : !error ? (
        <Empty>
          <h2 className="mb-2 text-3xl text-rubber">
            No trainers match these filters
          </h2>
          <p className="mb-4">
            Try clearing a location, date, or specialization. New trainers
            appear only after their credentials are reviewed.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/trainers" className="button">
              Clear all filters
            </Link>
            <Link href="/contact" className="nav-pill">
              Ask about a trainer
            </Link>
          </div>
        </Empty>
      ) : null}
    </>
  );
  // Signed-in clients browse inside their dashboard so the site feels like one app.
  if (user)
    return (
      <Shell title="Find your kind of coach" subtitle={intro}>
        {content}
      </Shell>
    );
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 pb-24 pt-12 sm:px-8 sm:pt-16">
        <h1 className="text-[clamp(3rem,8vw,6rem)]">Find your kind of coach.</h1>
        <p className="mb-10 mt-5 max-w-2xl text-lg text-steel">{intro}</p>
        {content}
      </main>
      <Footer />
    </>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <TrainerDirectory />
    </Suspense>
  );
}
