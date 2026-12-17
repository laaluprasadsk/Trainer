import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { deleteUpload } from "@/lib/storage";

// Bookings that still need both people: the account can't go until these finish.
export const OPEN_BOOKINGS = ["CONFIRMED", "IN_PROGRESS", "DISPUTED"] as const;

type Account = {
  id: string;
  clientProfile: { id: string } | null;
  trainerProfile: { id: string } | null;
};

/** Counts sessions that block deletion. Refunds still pending count unless skipped. */
export async function blockingBookings(u: Account, includeRefunds = true) {
  const profileFilter = [
    ...(u.clientProfile ? [{ clientId: u.clientProfile.id }] : []),
    ...(u.trainerProfile ? [{ trainerId: u.trainerProfile.id }] : []),
  ];
  if (!profileFilter.length) return 0;
  return prisma.booking.count({
    where: {
      OR: [
        { OR: profileFilter, status: { in: [...OPEN_BOOKINGS] } },
        ...(includeRefunds
          ? [{ OR: profileFilter, payment: { status: "REFUND_PENDING" as const } }]
          : []),
      ],
    },
  });
}

/**
 * Erases personal data and disables login. Booking and payment rows stay,
 * with no personal details, for accounting.
 */
export async function eraseAccount(u: Account) {
  const client = u.clientProfile;
  const trainer = u.trainerProfile;
  const uploads = await prisma.upload.findMany({ where: { userId: u.id } });
  const tag = u.id.slice(0, 8);
  await prisma.$transaction(async (tx) => {
    await tx.session.deleteMany({ where: { userId: u.id } });
    await tx.authToken.deleteMany({ where: { userId: u.id } });
    await tx.notification.deleteMany({ where: { userId: u.id } });
    if (client) {
      await tx.parqWaiver.deleteMany({ where: { clientId: client.id } });
      await tx.clientNote.deleteMany({ where: { clientId: client.id } });
      await tx.booking.updateMany({
        where: { clientId: client.id },
        data: { addressText: null },
      });
      await tx.booking.updateMany({
        where: {
          clientId: client.id,
          status: { in: ["REQUESTED", "PENDING_PAYMENT"] },
        },
        data: { status: "CANCELLED_BY_CLIENT" },
      });
      await tx.clientProfile.update({
        where: { id: client.id },
        data: {
          firstName: "Deleted",
          lastName: "user",
          avatarUrl: null,
          fitnessGoals: [],
          defaultLocationName: null,
        },
      });
    }
    if (trainer) {
      await tx.clientNote.deleteMany({ where: { trainerId: trainer.id } });
      await tx.booking.updateMany({
        where: {
          trainerId: trainer.id,
          status: { in: ["REQUESTED", "PENDING_PAYMENT"] },
        },
        data: { status: "DECLINED" },
      });
      await tx.availabilitySlot.deleteMany({
        where: {
          trainerId: trainer.id,
          status: "AVAILABLE",
          bookings: { none: {} },
        },
      });
      await tx.availabilitySlot.updateMany({
        where: { trainerId: trainer.id, status: "AVAILABLE" },
        data: { status: "BLOCKED" },
      });
      await tx.certification.updateMany({
        where: { trainerId: trainer.id },
        data: {
          documentUrl: "deleted",
          credentialId: null,
          adminReviewNote: null,
        },
      });
      await tx.trainerProfile.update({
        where: { id: trainer.id },
        data: {
          firstName: "Deleted",
          lastName: "trainer",
          avatarUrl: null,
          bio: null,
          slug: `deleted-${u.id}`,
          specializations: [],
          isPublished: false,
          stripeAccountId: null,
        },
      });
    }
    await tx.user.update({
      where: { id: u.id },
      data: {
        email: `deleted-${u.id}@deleted.invalid`,
        phoneNumber: `deleted-${u.id}`,
        passwordHash: hashPassword(randomBytes(32).toString("hex")),
        status: "SUSPENDED",
        emailVerifiedAt: null,
        phoneVerifiedAt: null,
      },
    });
  });
  // Files live outside the database; remove them after the records are gone.
  for (const file of uploads)
    await deleteUpload(file).catch(() =>
      console.error("Account deletion: upload cleanup failed", tag, file.id),
    );
}
