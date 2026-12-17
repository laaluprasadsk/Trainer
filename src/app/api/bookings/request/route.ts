import { SessionLocationType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUser, rateLimit } from "@/lib/auth";
import { api, assert, body, text } from "@/lib/http";
import {
  activeWhere,
  expireHolds,
  MIN_REQUEST_LEAD_MS,
  notifyEach,
  requestExpiry,
  trainerLock,
} from "@/lib/bookings";
import { pricing, slotInstant } from "@/lib/booking-domain";
import { smsEnabled } from "@/lib/messaging";
import { areaDistanceKm, isServiceArea } from "@/lib/service-areas";
import { deliverSoon } from "@/lib/delivery";

/**
 * A client asks for a slot. Nothing is charged: the trainer sees the client's
 * area and distance, accepts or declines, and only then does the client pay.
 */
export const POST = api(async (req) => {
  const u = await requireUser("CLIENT");
  assert(
    process.env.NODE_ENV !== "production" ||
      (u.emailVerifiedAt && (u.phoneVerifiedAt || !smsEnabled())),
    smsEnabled()
      ? "Verify your email and phone at /verify-account before booking."
      : "Verify your email at /verify-account before booking.",
    403,
  );
  assert(u.clientProfile, "Client profile missing.");
  await rateLimit(`booking-request:${u.id}`, 30);
  const b = await body(req);
  const slotId = text(b.slotId, "Slot");
  const mode = text(b.locationType, "Session type") as SessionLocationType;
  assert(
    Object.values(SessionLocationType).includes(mode),
    "Invalid session type.",
  );
  const addressText = text(
    b.addressText || "",
    "Session address or meeting details",
    500,
    false,
  );
  const area = text(b.area || "", "Area", 100, false);
  assert(
    mode === "ONLINE" || isServiceArea(area),
    "Choose the area you want to train in.",
  );
  const booking = await prisma.$transaction(async (tx) => {
    const slot = await tx.availabilitySlot.findUnique({
      where: { id: slotId },
    });
    assert(slot, "Slot not found.", 404);
    await trainerLock(tx, slot.trainerId);
    await expireHolds(tx, slot.trainerId);
    const trainer = await tx.trainerProfile.findUniqueOrThrow({
      where: { id: slot.trainerId },
      include: { user: true },
    });
    assert(
      trainer.verificationStatus === "APPROVED" &&
        trainer.user.status === "ACTIVE",
      "This trainer is not accepting bookings.",
      409,
    );
    assert(
      trainer.acceptedSessionModes.includes(mode),
      "Trainer does not offer that session type.",
    );
    assert(
      mode === "ONLINE" || addressText.length > 0,
      "Provide a session address.",
    );
    const fresh = await tx.availabilitySlot.findUniqueOrThrow({
      where: { id: slotId },
    });
    const start = slotInstant(slot.slotDate, slot.startTime);
    assert(
      fresh.status === "AVAILABLE" && start > new Date(),
      "The selected time slot is no longer available.",
      409,
    );
    assert(
      start.getTime() - Date.now() >= MIN_REQUEST_LEAD_MS,
      "Book at least 2 hours ahead so the trainer has time to accept.",
      409,
    );
    const existing = await tx.booking.findFirst({
      where: { slotId, ...activeWhere() },
    });
    if (existing) {
      assert(
        existing.clientId === u.clientProfile!.id &&
          ["REQUESTED", "PENDING_PAYMENT"].includes(existing.status),
        "The selected time slot is no longer available.",
        409,
      );
      return existing;
    }
    const settings = await tx.platformSettings.findUnique({
      where: { id: "platform" },
    });
    const created = await tx.booking.create({
      data: {
        slotId,
        trainerId: slot.trainerId,
        clientId: u.clientProfile!.id,
        status: "REQUESTED",
        locationType: mode,
        addressText,
        area: mode === "ONLINE" ? null : area,
        ...pricing(
          Number(trainer.hourlyRate),
          slot.startTime,
          slot.endTime,
          settings?.commissionBps ?? 1500,
          trainer.payoutPerHour == null ? null : Number(trainer.payoutPerHour),
          mode,
        ),
        currency: trainer.currency,
        expiresAt: requestExpiry(start),
      },
    });
    const km = areaDistanceKm(trainer.homeLocationName, created.area);
    const where =
      mode === "ONLINE"
        ? "online"
        : `in ${area.replace(", Bengaluru", "")}${km === null ? "" : km === 0 ? " (your area)" : ` (about ${km} km from you)`}`;
    await notifyEach(tx, created, {
      trainer: `New booking request for ${slot.slotDate.toISOString().slice(0, 10)} at ${slot.startTime}, ${where}. Accept or decline it from your dashboard.`,
    });
    return created;
  });
  deliverSoon();
  return {
    bookingId: booking.id,
    status: booking.status,
    expiresAt: booking.expiresAt,
  };
}, true);
