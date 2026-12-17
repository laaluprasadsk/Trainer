import { api, assert, body, number, text } from "@/lib/http";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * Set a trainer's payout per hour, or decline their open request.
 * Applies to bookings made from now on; existing bookings keep their split.
 */
export const POST = api(async (req) => {
  const admin = await requireUser("ADMIN");
  const b = await body(req);
  const trainerId = text(b.trainerId, "Trainer");
  const decline = b.decline === true;
  const amount = decline ? null : number(b.amount, "Payout per hour", 0, 20000);
  const trainer = await prisma.trainerProfile.findUnique({ where: { id: trainerId } });
  assert(trainer, "Trainer not found.", 404);
  if (!decline)
    assert(
      amount! <= Number(trainer.hourlyRate),
      `Payout can't be more than the session price of ₹${Number(trainer.hourlyRate)} per hour.`,
    );
  if (decline) assert(trainer.payoutRequestedAt, "There is no open request to decline.");

  await prisma.$transaction(async (tx) => {
    await tx.trainerProfile.update({
      where: { id: trainer.id },
      data: {
        ...(decline ? {} : { payoutPerHour: amount }),
        payoutRequestAmount: null,
        payoutRequestNote: null,
        payoutRequestedAt: null,
      },
    });
    await tx.adminAction.create({
      data: {
        adminId: admin.id,
        targetId: trainer.userId,
        action: decline ? "PAYOUT_REQUEST_DECLINED" : "PAYOUT_SET",
        note: decline ? "Payout request declined." : `Payout set to ₹${amount} per hour.`,
      },
    });
    await tx.notification.create({
      data: {
        userId: trainer.userId,
        message: decline
          ? "Your payout request was declined. Your payout per hour stays the same."
          : `Your payout is now ₹${amount} per hour of session, for bookings from today.`,
      },
    });
  });
  return {};
}, true);
