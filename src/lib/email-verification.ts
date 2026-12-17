import { randomBytes } from "node:crypto";
import { assert } from "./http";
import { digest } from "./auth";
import { prisma } from "./prisma";
import { sendEmail } from "./messaging";

/** Issues a fresh 30-minute, single-use link and emails it. */
export async function sendVerificationEmail(user: {
  id: string;
  email: string;
}) {
  assert(process.env.APP_URL, "Email verification is not configured.", 503);
  const token = randomBytes(32).toString("hex");
  const id = digest(token);
  await prisma.$transaction(async (tx) => {
    await tx.authToken.deleteMany({
      where: { userId: user.id, kind: "VERIFY_EMAIL" },
    });
    await tx.authToken.create({
      data: {
        id,
        userId: user.id,
        kind: "VERIFY_EMAIL",
        expiresAt: new Date(Date.now() + 1800000),
      },
    });
  });
  await sendEmail(
    user.email,
    "Verify your Trainrr email",
    `Confirm your email within 30 minutes by opening this secure link:\n${process.env.APP_URL}/verify-account?token=${token}\n\nIf you did not create this account, you can ignore this email.`,
    `verify-${id}`,
  );
}
