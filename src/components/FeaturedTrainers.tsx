"use client";
import Link from "next/link";
import { BadgeCheck, MapPin } from "lucide-react";
import { useResource, Notice } from "./ui/marketplace";
export function FeaturedTrainers() {
  const { data, error, loading } = useResource<{
    trainers: {
      id: string;
      slug: string;
      firstName: string;
      lastName: string;
      homeLocationName: string;
      hourlyRate: number;
      specializations: string[];
    }[];
  }>("/api/trainers/search");
  const trainers = data?.trainers.slice(0, 3) ?? [];
  return (
    <section className="px-4 py-20 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-5xl font-black uppercase leading-[0.92] text-rubber sm:text-6xl">
            Coaches you can book this week
          </h2>
          <Link
            href="/trainers"
            className="font-semibold text-rubber underline decoration-2 underline-offset-4"
          >
            See all trainers
          </Link>
        </div>
        <Notice error={error} />
        {loading ? (
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-44 animate-pulse rounded-3xl bg-chalk"
              />
            ))}
          </div>
        ) : trainers.length ? (
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {trainers.map((t) => (
              <Link
                className="group block rounded-3xl border border-rubber/10 bg-chalk p-6 transition-colors hover:border-rubber"
                href={`/trainers/${t.slug}`}
                key={t.id}
              >
                <p className="flex items-center gap-1.5 text-sm font-semibold text-plate-green">
                  <BadgeCheck className="h-4 w-4" /> Verified
                </p>
                <h3 className="mt-3 text-2xl font-bold text-rubber">
                  {t.firstName} {t.lastName}
                </h3>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-steel">
                  <MapPin className="h-4 w-4" />
                  {t.homeLocationName.replace(", Bengaluru", "")}
                </p>
                {t.specializations.length > 0 && (
                  <p className="mt-2 text-sm text-steel">
                    {t.specializations.slice(0, 3).join(", ")}
                  </p>
                )}
                <p className="mt-6 font-display text-3xl font-black text-rubber">
                  ₹{Math.round(t.hourlyRate).toLocaleString("en-IN")}
                  <span className="ml-1 font-sans text-sm font-semibold text-steel">
                    per hour
                  </span>
                </p>
              </Link>
            ))}
          </div>
        ) : (
          !error && (
            <div className="mt-10 rounded-3xl border border-dashed border-rubber/25 p-8">
              <p className="text-lg font-semibold text-rubber">
                Our first coaches are being verified right now.
              </p>
              <p className="mt-2 max-w-xl text-steel">
                Every trainer&apos;s certificates are checked by hand before
                they can take bookings. Are you a certified trainer?{" "}
                <Link
                  href="/register?role=trainer"
                  className="font-semibold text-rubber underline underline-offset-4"
                >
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
