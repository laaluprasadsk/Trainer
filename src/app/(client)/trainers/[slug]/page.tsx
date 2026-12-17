import type { Metadata } from "next";
import { currentUser } from "@/lib/auth";
import Image from "next/image";
import Link from "next/link";
import { availableSlots } from "@/lib/bookings";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/layout/Navbar";
import { SlotBookingWidget } from "@/components/booking/SlotBookingWidget";
import { Footer } from "@/components/layout/Footer";
import { initials } from "@/components/ui/marketplace";
import { rateFor } from "@/lib/booking-domain";
import { goalBlob, goalPlate, modeLabel, properName } from "@/lib/format";
import {
  ArrowLeft,
  Award,
  Check,
  Clock,
  MapPin,
  ShieldCheck,
  Star,
} from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const t = await prisma.trainerProfile
    .findFirst({
      where: { slug, verificationStatus: "APPROVED", isPublished: true },
      select: {
        firstName: true,
        lastName: true,
        homeLocationName: true,
        specializations: true,
        yearsExperience: true,
      },
    })
    .catch(() => null);
  if (!t) return { title: "Trainer" };
  const name = properName(`${t.firstName} ${t.lastName}`);
  const description = `${name} is a verified personal trainer in ${t.homeLocationName} with ${t.yearsExperience} years of coaching${t.specializations.length ? `, focused on ${t.specializations.slice(0, 2).join(" and ")}` : ""}. Book a session on Trainrr.`;
  return {
    title: `${name}, personal trainer`,
    description,
    openGraph: { title: `${name} on Trainrr`, description },
  };
}

export default async function TrainerProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const trainer = await prisma.trainerProfile.findFirst({
    where: {
      slug,
      verificationStatus: "APPROVED",
      isPublished: true,
      user: { status: "ACTIVE" },
    },
    include: {
      certifications: { where: { status: "APPROVED" } },
      reviews: { take: 20, orderBy: { createdAt: "desc" } },
    },
  });
  if (!trainer) notFound();
  const viewer = await currentUser();
  const bookableSlots = (
    await availableSlots(trainer.id, viewer?.clientProfile?.id)
  ).map((s) => ({
    id: s.id,
    date: s.slotDate.toISOString().slice(0, 10),
    startTime: s.startTime,
    endTime: s.endTime,
  }));
  const name = properName(`${trainer.firstName} ${trainer.lastName}`);
  const lead = trainer.specializations[0] ?? "";
  const rating = Number(trainer.ratingAvg);
  return (
    <div className="flex min-h-screen flex-col bg-chalk font-sans">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-24 pt-8 sm:px-8 sm:pt-12">
        <Link
          href="/trainers"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-steel hover:text-rubber"
        >
          <ArrowLeft className="h-4 w-4" /> All trainers
        </Link>

        <section className="relative overflow-hidden rounded-[32px] bg-rubber p-6 text-chalk sm:p-10">
          <span
            aria-hidden
            className={`absolute -right-16 -top-20 h-72 w-72 rounded-full ${goalBlob(lead)}`}
          />
          <span
            aria-hidden
            className="absolute -bottom-24 right-24 hidden h-48 w-48 rounded-full bg-plate-blue sm:block"
          />
          <div className="relative flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end">
              {trainer.avatarUrl ? (
                <Image
                  src={trainer.avatarUrl}
                  alt={name}
                  width={128}
                  height={128}
                  unoptimized
                  loading="eager"
                  className="h-28 w-28 rounded-3xl object-cover ring-4 ring-chalk/15 sm:h-32 sm:w-32"
                />
              ) : (
                <span
                  aria-hidden
                  className="grid h-28 w-28 place-items-center rounded-3xl bg-chalk/10 font-display text-6xl font-black text-bolt ring-1 ring-chalk/15 sm:h-32 sm:w-32"
                >
                  {initials(name)}
                </span>
              )}
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-bolt px-3 py-1 text-xs font-bold text-rubber">
                  <ShieldCheck className="h-3.5 w-3.5" /> Verified trainer
                </span>
                <h1 className="mt-3 text-[clamp(2.75rem,7vw,5rem)]">{name}</h1>
                <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-chalk/70">
                  <li className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" />
                    {trainer.homeLocationName}
                  </li>
                  <li className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4" />
                    {trainer.yearsExperience} years coaching
                  </li>
                  <li className="inline-flex items-center gap-1.5">
                    <Star className="h-4 w-4" />
                    {trainer.ratingCount
                      ? `${rating.toFixed(1)} from ${trainer.ratingCount} review${trainer.ratingCount === 1 ? "" : "s"}`
                      : "New on Trainrr"}
                  </li>
                </ul>
              </div>
            </div>
            <div className="shrink-0 md:text-right">
              <p className="text-sm text-chalk/60">Per session hour</p>
              <p className="font-display text-6xl font-black leading-none text-bolt">
                ₹{Number(trainer.hourlyRate).toLocaleString("en-IN")}
              </p>
              {trainer.acceptedSessionModes.includes("ONLINE") && (
                <p className="mt-2 text-sm text-chalk/70">
                  Online: ₹
                  {rateFor(Number(trainer.hourlyRate), "ONLINE").toLocaleString("en-IN")}
                  /hour (half price)
                </p>
              )}
            </div>
          </div>
          {trainer.specializations.length > 0 && (
            <ul className="relative mt-8 flex flex-wrap gap-2">
              {trainer.specializations.map((spec: string) => (
                <li
                  key={spec}
                  className="inline-flex items-center gap-2 rounded-full bg-chalk/10 px-3.5 py-1.5 text-sm font-semibold"
                >
                  <span aria-hidden className={`h-3 w-3 rounded-full ${goalPlate(spec)}`} />
                  {spec}
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {trainer.bio && (
              <section className="rounded-3xl bg-white p-7 ring-1 ring-rubber/10">
                <h2 className="mb-3 text-3xl">About {trainer.firstName ? properName(trainer.firstName) : "the coach"}</h2>
                <p className="whitespace-pre-line leading-relaxed text-steel">
                  {trainer.bio}
                </p>
              </section>
            )}

            <section className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl bg-white p-6 ring-1 ring-rubber/10">
                <h2 className="text-2xl">Where you can train</h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {trainer.acceptedSessionModes.map((mode) => (
                    <li key={mode} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-plate-green" />
                      {modeLabel(mode)}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-3xl bg-white p-6 ring-1 ring-rubber/10">
                <h2 className="text-2xl">Service area</h2>
                <p className="mt-3 text-sm text-steel">
                  Based in {trainer.homeLocationName}. Travels up to{" "}
                  {Number(trainer.serviceRadiusKm)} km for home and park
                  sessions. All times are in IST.
                </p>
              </div>
            </section>

            <section className="rounded-3xl bg-white p-7 ring-1 ring-rubber/10">
              <h2 className="mb-4 text-3xl">Checked certificates</h2>
              {trainer.certifications.length ? (
                <ul className="space-y-3">
                  {trainer.certifications.map((cert) => (
                    <li
                      key={cert.id}
                      className="flex items-center gap-4 rounded-2xl bg-chalk p-4"
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-rubber text-bolt">
                        <Award className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-bold">{cert.title}</p>
                        <p className="text-sm text-steel">
                          {cert.issuingOrganization}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-steel">
                  Identity and documents checked by Trainrr.
                </p>
              )}
            </section>

            <section className="rounded-3xl bg-white p-7 ring-1 ring-rubber/10">
              <h2 className="mb-4 text-3xl">Client reviews</h2>
              {trainer.reviews.length ? (
                <ul className="divide-y divide-rubber/10">
                  {trainer.reviews.map((r) => (
                    <li key={r.id} className="py-4 first:pt-0 last:pb-0">
                      <p className="flex gap-0.5" aria-label={`${r.rating} out of 5`}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            aria-hidden
                            className={`h-4 w-4 ${n <= r.rating ? "fill-plate-yellow text-plate-yellow" : "text-rubber/20"}`}
                          />
                        ))}
                      </p>
                      {r.comment && (
                        <p className="mt-2 text-sm leading-relaxed">{r.comment}</p>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-steel">
                  No reviews yet. Clients can review after a completed session.
                </p>
              )}
            </section>

            <section className="rounded-3xl bg-chalk-deep p-6">
              <h2 className="text-2xl">Booking terms</h2>
              <p className="mt-2 text-sm leading-relaxed text-steel">
                Your booking is confirmed once payment goes through. Cancel at
                least 24 hours before the session and your payment goes into
                refund review.{" "}
                <Link className="font-semibold text-rubber underline" href="/cancellation-refunds">
                  Read the refund policy
                </Link>
              </p>
            </section>
          </div>

          <div className="order-first lg:order-none lg:col-span-1">
            <div className="lg:sticky lg:top-28">
              <SlotBookingWidget
                trainerId={trainer.id}
                modes={trainer.acceptedSessionModes}
                trainerName={name}
                hourlyRate={Number(trainer.hourlyRate)}
                slots={bookableSlots}
              />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
