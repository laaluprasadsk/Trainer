-- Admin-set payout per trainer, and a trainer's request for a different payout.
ALTER TABLE "trainer_profiles"
  ADD COLUMN "payout_per_hour" DECIMAL(10,2),
  ADD COLUMN "payout_request_amount" DECIMAL(10,2),
  ADD COLUMN "payout_request_note" TEXT,
  ADD COLUMN "payout_requested_at" TIMESTAMP(3);
