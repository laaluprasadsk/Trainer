import { randomInt, timingSafeEqual } from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { assert } from "./http";
import { slotInstant } from "./booking-domain";
// Four digits keeps the code easy to read aloud at the gym; attempts are
// rate limited per booking so it cannot be guessed.
export const newSessionOtp = () => String(randomInt(0, 10000)).padStart(4, "0");
export const START_WINDOW_MS = 30 * 60000;
function otpMatches(expected: string, given: string) {
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
}
export function activeWhere(): Prisma.BookingWhereInput {
  return {
    OR: [
      { status: { in: ["CONFIRMED", "IN_PROGRESS", "COMPLETED"] } },
      { status: "PENDING_PAYMENT", expiresAt: { gt: new Date() } },
    ],
  };
}
export async function trainerLock(
  tx: Prisma.TransactionClient,
  trainerId: string,
) {
  await tx.$queryRaw`SELECT id FROM trainer_profiles WHERE id = ${trainerId} FOR UPDATE`;
}
export async function expireHolds(
  tx: Prisma.TransactionClient,
  trainerId: string,
) {
  await tx.booking.updateMany({
    where: {
      trainerId,
      status: "PENDING_PAYMENT",
      expiresAt: { lte: new Date() },
    },
    data: { status: "CANCELLED_BY_CLIENT" },
  });
}
export async function notifyBooking(
  tx: Prisma.TransactionClient,
  b: { id?: string; clientId: string; trainerId: string },
  message: string,
  smsTemplate?: "CONFIRMED" | "CANCELLED",
) {
  const [client, trainer] = await Promise.all([
    tx.clientProfile.findUniqueOrThrow({ where: { id: b.clientId } }),
    tx.trainerProfile.findUniqueOrThrow({ where: { id: b.trainerId } }),
  ]);
  const booking =
    b.id && smsTemplate
      ? await tx.booking.findUnique({
          where: { id: b.id },
          include: { slot: true },
        })
      : null;
  await tx.notification.createMany({
    data: [client.userId, trainer.userId].map((userId) => ({
      userId,
      message,
      href: "/bookings",
      ...(booking && smsTemplate
        ? {
            smsTemplate,
            smsVariables: {
              booking: booking.id.slice(0, 8),
              date: booking.slot.slotDate.toISOString().slice(0, 10),
              time: booking.slot.startTime,
            },
          }
        : {}),
    })),
  });
}
export async function availableSlots(trainerId: string, clientId?: string) {
  const slots = await prisma.availabilitySlot.findMany({
    where: {
      trainerId,
      status: "AVAILABLE",
      slotDate: { gte: new Date(Date.now() - 86400000) },
      OR: [
        { bookings: { none: activeWhere() } },
        ...(clientId
          ? [
              {
                bookings: {
                  some: {
                    clientId,
                    status: "PENDING_PAYMENT" as const,
                    expiresAt: { gt: new Date() },
                  },
                },
              },
            ]
          : []),
      ],
    },
    orderBy: [{ slotDate: "asc" }, { startTime: "asc" }],
  });
  return slots.filter((s) => slotInstant(s.slotDate, s.startTime) > new Date());
}
export async function changeBooking(
  user: {
    role: string;
    clientProfile: { id: string } | null;
    trainerProfile: { id: string } | null;
  },
  id: string,
  action: string,
  targetSlotId?: string,
  otp?: string,
) {
  return prisma.$transaction(async (tx) => {
    const found = await tx.booking.findUnique({ where: { id } });
    assert(found, "Booking not found.", 404);
    assert(
      user.role === "ADMIN" ||
        (user.role === "CLIENT" && found.clientId === user.clientProfile?.id) ||
        (user.role === "TRAINER" &&
          found.trainerId === user.trainerProfile?.id),
      "Booking not found.",
      404,
    );
    await trainerLock(tx, found.trainerId);
    const b = await tx.booking.findUniqueOrThrow({
      where: { id },
      include: { slot: true, payment: true },
    });
    if (action === "RESCHEDULE") {
      assert(
        user.role === "CLIENT",
        "Only the client can reschedule this booking.",
        403,
      );
      assert(
        b.status === "CONFIRMED",
        "Only confirmed sessions can be rescheduled.",
        409,
      );
      assert(targetSlotId, "Choose a new available time.");
      assert(
        slotInstant(b.slot.slotDate, b.slot.startTime).getTime() - Date.now() >=
          86400000,
        "Rescheduling requires at least 24 hours notice.",
        409,
      );
      await expireHolds(tx, b.trainerId);
      const target = await tx.availabilitySlot.findFirst({
        where: {
          id: targetSlotId,
          trainerId: b.trainerId,
          status: "AVAILABLE",
        },
        include: { bookings: { where: activeWhere() } },
      });
      assert(
        target &&
          target.bookings.length === 0 &&
          slotInstant(target.slotDate, target.startTime) > new Date(),
        "The selected replacement time is no longer available.",
        409,
      );
      const minutes = (time: string) =>
        Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
      assert(
        minutes(target.endTime) - minutes(target.startTime) ===
          minutes(b.slot.endTime) - minutes(b.slot.startTime),
        "Choose a replacement slot with the same session duration.",
        409,
      );
      await tx.booking.update({ where: { id }, data: { slotId: target.id } });
      await tx.availabilitySlot.update({
        where: { id: b.slotId },
        data: { status: "AVAILABLE" },
      });
      await tx.availabilitySlot.update({
        where: { id: target.id },
        data: { status: "BOOKED" },
      });
    } else if (action === "START") {
      assert(
        user.role === "TRAINER",
        "Only the session trainer can start it.",
        403,
      );
      assert(
        b.status === "CONFIRMED",
        "Only confirmed sessions can be started.",
        409,
      );
      assert(
        slotInstant(b.slot.slotDate, b.slot.startTime).getTime() -
          Date.now() <=
          START_WINDOW_MS,
        "You can start the session up to 30 minutes before its start time.",
        409,
      );
      assert(
        b.sessionOtp,
        "Ask the client to open their booking page to generate the session code.",
        409,
      );
      assert(
        otp && /^\d{4}$/.test(otp) && otpMatches(b.sessionOtp, otp),
        "Incorrect session code. Ask the client for the 4-digit code on their booking page.",
        400,
      );
      await tx.booking.update({
        where: { id },
        data: { status: "IN_PROGRESS" },
      });
    } else if (action === "COMPLETE") {
      assert(
        user.role === "TRAINER",
        "Only the session trainer can complete it.",
        403,
      );
      assert(
        b.status === "IN_PROGRESS",
        "Start the session with the client's code before completing it.",
        409,
      );
      assert(
        slotInstant(b.slot.slotDate, b.slot.endTime) <= new Date(),
        "Only sessions that have ended can be completed.",
        409,
      );
      await tx.booking.update({ where: { id }, data: { status: "COMPLETED" } });
    } else {
      assert(action === "CANCEL", "Unknown action.");
      assert(
        ["PENDING_PAYMENT", "CONFIRMED"].includes(b.status),
        "This booking cannot be cancelled.",
        409,
      );
      if (user.role === "CLIENT" && b.status === "CONFIRMED")
        assert(
          slotInstant(b.slot.slotDate, b.slot.startTime).getTime() -
            Date.now() >=
            86400000,
          "Client cancellation requires at least 24 hours notice.",
          409,
        );
      await tx.booking.update({
        where: { id },
        data: {
          status:
            user.role === "TRAINER"
              ? "CANCELLED_BY_TRAINER"
              : "CANCELLED_BY_CLIENT",
        },
      });
      await tx.availabilitySlot.update({
        where: { id: b.slotId },
        data: { status: "AVAILABLE" },
      });
      if (b.payment && b.payment.status === "HELD_IN_ESCROW")
        await tx.payment.update({
          where: { id: b.payment.id },
          data: { status: "REFUND_PENDING" },
        });
    }
    await notifyBooking(
      tx,
      b,
      `Session ${id.slice(0, 8)} ${
        action === "COMPLETE"
          ? "completed. You can now leave a review."
          : action === "START"
            ? "started. Your trainer verified your session code."
            : action === "RESCHEDULE"
            ? "rescheduled. Open your booking for the updated time."
            : "cancelled. Any captured payment is queued for refund review."
      }`,
      action === "CANCEL" ? "CANCELLED" : undefined,
    );
    return {};
  });
}
