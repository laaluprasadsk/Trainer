import { cookies } from "next/headers";
import { api, assert, body, text } from "@/lib/http";
import { rateLimit, requireUser, verifyPassword } from "@/lib/auth";
import { blockingBookings, eraseAccount } from "@/lib/account-deletion";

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

  assert(
    (await blockingBookings(u)) === 0,
    "You have upcoming or unsettled sessions. Finish or cancel them (and wait for any refund) before deleting your account.",
    409,
  );
  await eraseAccount(u);
  (await cookies()).delete("trainer_session");
  return { message: "Your account has been deleted." };
}, true);
