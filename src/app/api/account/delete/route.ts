import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { api, assert, body, text } from "@/lib/http";
import {
  hashPassword,
  rateLimit,
  requireUser,
  verifyPassword,
} from "@/lib/auth";
import { deleteUpload } from "@/lib/storage";

// Bookings that still need both people: the account can't go until these finish.
const OPEN_BOOKINGS = ["CONFIRMED", "IN_PROGRESS", "DISPUTED"] as const;

/**
 * Self-service account deletion. Personal data is erased, login is disabled,
 * and booking/payment rows stay (with no personal details) for accounting.
 */
export const POST = api(async (req) => {
  const u = await requireUser();
  assert(u.role !== "ADMIN", "Admin accounts can't be deleted here.", 403);
  await rateLimit(`account-delete:${u.id}`, 5);
  const b = await body(req);
  const password = text(b.password, "Password", 128);
  assert(b.confirm === "DELETE", "Type DELETE to confirm.");
  assert(verifyPassword(password, u.passwordHash), "Password is incorrect.");

  const client = u.clientProfile;
  const trainer = u.trainerProfile;
  const profileFilter = [
    ...(client ? [{ clientId: client.id }] : []),
    ...(trainer ? [{ trainerId: trainer.id }] : []),
  ];
  if (profileFilter.length) {
    const open = await prisma.booking.count({
      where: {
        OR: [
          { OR: profileFilter, status: { in: [...OPEN_BOOKINGS] } },
          { OR: profileFilter, payment: { status: "REFUND_PENDING" } },
        ],
      },
    });
    assert(
      open === 0,
      "You have upcoming or unsettled sessions. Finish or cancel them (and wait for any refund) before deleting your account.",
      409,
    );
  }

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
        where: { clientId: client.id, status: "PENDING_PAYMENT" },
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
  (await cookies()).delete("trainer_session");
  return { message: "Your account has been deleted." };
}, true);
