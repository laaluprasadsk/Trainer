-- Trainers who registered but never uploaded a document are not awaiting review.
UPDATE "trainer_profiles" tp
SET "verification_status" = 'UNVERIFIED'
WHERE tp."verification_status" = 'PENDING'
  AND NOT EXISTS (
    SELECT 1 FROM "certifications" c WHERE c."trainer_id" = tp."id"
  );
