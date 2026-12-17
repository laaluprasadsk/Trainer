import { slotInstant } from "@/lib/booking-domain";
import { api, body, text } from "@/lib/http";
import { rateLimit, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { changeBooking } from "@/lib/bookings";
import { areaDistanceKm } from "@/lib/service-areas";
import { deliverSoon } from "@/lib/delivery";
export const GET = api(async () => {
  const u = await requireUser();
  const rows = await prisma.booking.findMany({
    where:
      u.role === "ADMIN"
        ? {}
        : u.role === "CLIENT"
          ? { clientId: u.clientProfile!.id }
          : { trainerId: u.trainerProfile!.id },
    include: {
      slot: true,
      payment: true,
      review: true,
      trainer: {
        select: { id: true, firstName: true, lastName: true, slug: true },
      },
      client: { select: { firstName: true, lastName: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 500,
  });
  // The session code proves the client is present, so only the client sees it.
  // The platform's share is between Trainrr and the admin, never shown to either side.
  const trainerHome = u.trainerProfile?.homeLocationName;
  const bookings = rows.map(({ sessionOtp, platformFee, trainerPayout, payment, ...raw }) => {
    // Trainers see the client's area and distance first; the exact address
    // only once the session is paid for.
    const rest =
      u.role === "TRAINER"
        ? {
            ...raw,
            distanceKm: areaDistanceKm(trainerHome, raw.area),
            addressText: ["CONFIRMED", "IN_PROGRESS", "COMPLETED", "DISPUTED"].includes(raw.status)
              ? raw.addressText
              : null,
          }
        : raw;
    const base =
      u.role === "ADMIN"
        ? { ...rest, platformFee, trainerPayout, payment }
        : {
            ...rest,
            ...(u.role === "TRAINER" ? { trainerPayout } : {}),
            payment: payment && {
              ...payment,
              platformFee: undefined,
              ...(u.role === "CLIENT" ? { trainerAmount: undefined } : {}),
            },
          };
    return u.role === "CLIENT" && ["CONFIRMED", "IN_PROGRESS"].includes(rest.status)
      ? { ...base, sessionOtp }
      : base;
  });
  const scope =
    u.role === "ADMIN"
      ? {}
      : u.role === "CLIENT"
        ? { clientId: u.clientProfile!.id }
        : { trainerId: u.trainerProfile!.id };
  const all = await prisma.booking.findMany({
    where: scope,
    select: {
      status: true,
      trainerId: true,
      expiresAt: true,
      slot: { select: { slotDate: true, startTime: true } },
    },
  });
  const cancelled = (b: (typeof all)[number]) =>
    b.status.startsWith("CANCELLED") ||
    b.status === "DECLINED" ||
    (["REQUESTED", "PENDING_PAYMENT"].includes(b.status) &&
      !!b.expiresAt &&
      b.expiresAt < new Date());
  const overview: Record<string, string | number> = {
    "Total sessions": all.length,
    Upcoming: all.filter(
      (b) =>
        b.status === "CONFIRMED" &&
        slotInstant(b.slot.slotDate, b.slot.startTime) > new Date(),
    ).length,
    Completed: all.filter((b) => b.status === "COMPLETED").length,
    Cancelled: all.filter(cancelled).length,
  };
  if (u.role === "TRAINER") {
    overview["New requests"] = all.filter(
      (b) =>
        b.status === "REQUESTED" && !!b.expiresAt && b.expiresAt > new Date(),
    ).length;
    overview["Verification"] = u.trainerProfile!.verificationStatus;
    overview["Average rating"] = Number(u.trainerProfile!.ratingAvg);
    overview["Today's sessions"] = all.filter(
      (b) =>
        b.status === "CONFIRMED" &&
        b.slot.slotDate.toISOString().slice(0, 10) ===
          new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(
            new Date(),
          ),
    ).length;
    const earnings = await prisma.payment.aggregate({
      where: {
        booking: scope,
        status: { in: ["HELD_IN_ESCROW", "TRANSFERRED"] },
      },
      _sum: { trainerAmount: true },
    });
    overview["Trainer earnings (INR)"] = Number(
      earnings._sum.trainerAmount || 0,
    );
  } else
    overview["Trainers worked with"] = new Set(
      all.filter((b) => b.status === "COMPLETED").map((b) => b.trainerId),
    ).size;
  return { bookings, overview };
});
export const PATCH = api(async (req) => {
  const u = await requireUser();
  const b = await body(req);
  const action = text(b.action, "Action");
  const id = text(b.id, "Booking");
  if (action === "START") await rateLimit(`session-otp:${id}`, 5);
  deliverSoon();
  return changeBooking(
    u,
    id,
    action,
    action === "RESCHEDULE" ? text(b.slotId, "Replacement slot") : undefined,
    action === "START" ? text(b.otp, "Session code", 4) : undefined,
    ["ACCEPT", "DECLINE"].includes(action)
      ? text(b.note || "", "Note", 300, false)
      : undefined,
  );
}, true);
