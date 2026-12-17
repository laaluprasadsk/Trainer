import { api, assert, body, number, text } from "@/lib/http";
import { requireUser, rateLimit } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * A trainer's earnings. Only the trainer's own amounts are returned: the
 * platform's share and any percentage stay between Trainrr and the admin.
 */
export const GET = api(async () => {
  const u = await requireUser("TRAINER");
  const profile = await prisma.trainerProfile.findUniqueOrThrow({
    where: { id: u.trainerProfile!.id },
    select: {
      payoutPerHour: true,
      payoutRequestAmount: true,
      payoutRequestNote: true,
      payoutRequestedAt: true,
    },
  });
  const payments = await prisma.payment.findMany({
    where: { booking: { trainerId: u.trainerProfile!.id } },
    select: {
      id: true,
      status: true,
      trainerAmount: true,
      createdAt: true,
      booking: {
        select: {
          slot: { select: { slotDate: true, startTime: true, endTime: true } },
          client: { select: { firstName: true, lastName: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  const captured = payments.filter((p) =>
    ["HELD_IN_ESCROW", "TRANSFERRED"].includes(p.status),
  );
  const sum = (rows: typeof payments) =>
    rows.reduce((s, p) => s + Number(p.trainerAmount), 0);
  return {
    payoutPerHour: profile.payoutPerHour == null ? null : Number(profile.payoutPerHour),
    request: profile.payoutRequestedAt
      ? {
          amount: Number(profile.payoutRequestAmount),
          note: profile.payoutRequestNote,
          requestedAt: profile.payoutRequestedAt,
        }
      : null,
    payments,
    summary: {
      earned: sum(captured),
      pending: sum(captured.filter((p) => p.status === "HELD_IN_ESCROW")),
      paid: sum(captured.filter((p) => p.status === "TRANSFERRED")),
    },
  };
});

/** Ask the admin for a different payout per hour. Replaces any open request. */
export const POST = api(async (req) => {
  const u = await requireUser("TRAINER");
  await rateLimit(`payout-request:${u.id}`, 5);
  const b = await body(req);
  const amount = number(b.amount, "Requested payout", 100, 20000);
  const note = text(b.note || "", "Reason", 500, false);
  const profile = await prisma.trainerProfile.findUniqueOrThrow({
    where: { id: u.trainerProfile!.id },
  });
  assert(
    profile.payoutPerHour == null || amount !== Number(profile.payoutPerHour),
    "That is already your payout.",
  );
  await prisma.$transaction(async (tx) => {
    await tx.trainerProfile.update({
      where: { id: profile.id },
      data: {
        payoutRequestAmount: amount,
        payoutRequestNote: note || null,
        payoutRequestedAt: new Date(),
      },
    });
    const admins = await tx.user.findMany({
      where: { role: "ADMIN", status: "ACTIVE" },
      select: { id: true },
    });
    if (admins.length)
      await tx.notification.createMany({
        data: admins.map((a) => ({
          userId: a.id,
          message: `${profile.firstName} ${profile.lastName} asked for a payout of ₹${amount} per hour.`,
        })),
      });
  });
  return {};
}, true);

/** Withdraw an open payout request. */
export const DELETE = api(async () => {
  const u = await requireUser("TRAINER");
  await prisma.trainerProfile.update({
    where: { id: u.trainerProfile!.id },
    data: { payoutRequestAmount: null, payoutRequestNote: null, payoutRequestedAt: null },
  });
  return {};
}, true);
