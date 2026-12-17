-- Clients now request a slot; the trainer accepts before the client pays.
ALTER TYPE "BookingStatus" ADD VALUE IF NOT EXISTS 'REQUESTED';
ALTER TYPE "BookingStatus" ADD VALUE IF NOT EXISTS 'DECLINED';

ALTER TABLE "bookings" ADD COLUMN "area" TEXT;
