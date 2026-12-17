import { prisma } from "@/lib/prisma";
import { requireUser, rateLimit } from "@/lib/auth";
import { api, assert, body, HttpError, text } from "@/lib/http";
import { expireHolds, trainerLock } from "@/lib/bookings";
import { slotInstant } from "@/lib/booking-domain";
import { gateway } from "@/lib/payments";
import { smsEnabled } from "@/lib/messaging";

function getProviderStatus(error: unknown) {
  if (!error || typeof error !== "object") return undefined;

  const candidate = error as { statusCode?: unknown; status?: unknown };
  const status = Number(candidate.statusCode ?? candidate.status);
  return Number.isInteger(status) ? status : undefined;
}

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
  await rateLimit(`checkout:${u.id}`, 30);
  const provider = gateway();
  const b = await body(req);
  const bookingId = text(b.bookingId, "Booking");
  // Clients pay only for a request the trainer has accepted.
  const booking = await prisma.$transaction(async (tx) => {
    const found = await tx.booking.findFirst({
      where: { id: bookingId, clientId: u.clientProfile!.id },
    });
    assert(found, "Booking not found.", 404);
    await trainerLock(tx, found.trainerId);
    await expireHolds(tx, found.trainerId);
    const live = await tx.booking.findUniqueOrThrow({
      where: { id: bookingId },
      include: { payment: true, slot: true, trainer: { include: { user: true } } },
    });
    assert(
      live.status !== "REQUESTED",
      "Your trainer hasn't accepted this request yet.",
      409,
    );
    assert(
      live.status === "PENDING_PAYMENT" &&
        live.expiresAt &&
        live.expiresAt > new Date() &&
        slotInstant(live.slot.slotDate, live.slot.startTime) > new Date(),
      "The time to pay for this session has passed. Send a new request.",
      409,
    );
    assert(
      live.trainer.verificationStatus === "APPROVED" &&
        live.trainer.user.status === "ACTIVE",
      "This trainer is not accepting bookings.",
      409,
    );
    return live;
  });
  const amount = Math.round(Number(booking.totalAmount) * 100);
  assert(
    Number.isSafeInteger(amount) && amount >= 100,
    "The booking total must be at least ₹1.00.",
  );
  if (booking.payment)
    return {
      bookingId: booking.id,
      orderId: booking.payment.gatewayOrderId,
      amount,
      currency: booking.currency,
      key: process.env.RAZORPAY_KEY_ID,
    };
  let order;
  try {
    order = await provider.orders.create({
      amount,
      currency: booking.currency,
      receipt: booking.id,
    });
  } catch (error) {
    if (getProviderStatus(error) === 401) {
      throw new HttpError(401, "Payment service authentication failed.");
    }

    throw new HttpError(
      500,
      "Unable to create the payment order. Please try again.",
    );
  }
  const saved = await prisma.payment
    .create({
      data: {
      bookingId: booking.id,
      gatewayOrderId: order.id,
      grossAmount: booking.totalAmount,
      platformFee: booking.platformFee,
      trainerAmount: booking.trainerPayout,
      },
    })
    // Two taps at once: keep whichever order was saved first.
    .catch(() =>
      prisma.payment.findUniqueOrThrow({ where: { bookingId: booking.id } }),
    );
  return {
    bookingId: booking.id,
    orderId: saved.gatewayOrderId,
    amount: Number(order.amount),
    currency: order.currency,
    key: process.env.RAZORPAY_KEY_ID,
  };
}, true);
