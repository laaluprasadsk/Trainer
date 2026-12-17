import {
  bookingStatus,
  clock,
  modeLabel,
  paymentStatus,
  properName,
  slotDay,
} from "@/lib/format";
import Link from "next/link";
import { notFound } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slotInstant } from "@/lib/booking-domain";
import { newSessionOtp } from "@/lib/bookings";
import { PrintReceiptButton } from "@/components/PrintReceiptButton";
import { Navbar } from "@/components/layout/Navbar";

const money = (value: number | string) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(
    Number(value),
  );

export default async function BookingDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ confirmed?: string }>;
}) {
  const user = await currentUser();
  const { id } = await params;
  const booking = user?.clientProfile
    ? await prisma.booking.findFirst({
        where: { id, clientId: user.clientProfile.id },
        include: { slot: true, payment: true, trainer: true },
      })
    : null;
  if (!booking) notFound();
  // Bookings confirmed before session codes existed get one on first view.
  if (booking.status === "CONFIRMED" && !booking.sessionOtp) {
    await prisma.booking.updateMany({
      where: { id: booking.id, sessionOtp: null },
      data: { sessionOtp: newSessionOtp() },
    });
    const fresh = await prisma.booking.findUnique({
      where: { id: booking.id },
      select: { sessionOtp: true },
    });
    booking.sessionOtp = fresh?.sessionOtp ?? null;
  }
  const query = await searchParams;
  const start = slotInstant(booking.slot.slotDate, booking.slot.startTime);
  const end = slotInstant(booking.slot.slotDate, booking.slot.endTime);
  const calendar = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Trainrr//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${booking.id}@yourtrainrr.com`,
    `DTSTAMP:${new Date()
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "")}`,
    `DTSTART:${start
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "")}`,
    `DTEND:${end
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "")}`,
    `SUMMARY:Training with ${booking.trainer.firstName} ${booking.trainer.lastName}`,
    `DESCRIPTION:Trainrr booking ${booking.id}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  return (
    <>
      <Navbar />
      <main className="market-shell max-w-3xl">
        {query.confirmed === "1" && booking.status === "CONFIRMED" && (
          <div
            role="status"
            className="mb-6 rounded-2xl border border-rubber/15 bg-chalk p-5 text-rubber"
          >
            <h1 className="text-5xl font-black">Your session is confirmed.</h1>
            <p className="mt-2">
              The trainer has been notified and this slot is no longer available
              to other clients.
            </p>
          </div>
        )}
        {booking.status === "CONFIRMED" && booking.sessionOtp && (
          <section
            aria-labelledby="session-code"
            className="mb-6 rounded-2xl border border-bolt/50 bg-white p-6 text-center print:hidden"
          >
            <p
              id="session-code"
              className="text-xs font-bold tracking-[0.2em] text-plate-green"
            >
              SESSION START CODE
            </p>
            <p className="mt-3 font-mono text-5xl font-black tracking-[0.4em] text-rubber">
              {booking.sessionOtp}
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm text-rubber">
              Share this code with your trainer only when you meet in person.
              They enter it to start the session. Never share it over phone or
              chat before the session.
            </p>
          </section>
        )}
        {booking.status === "IN_PROGRESS" && (
          <div
            role="status"
            className="mb-6 rounded-2xl bg-plate-blue p-5 font-semibold text-white"
          >
            Your trainer verified your code. Session in progress.
          </div>
        )}
        <section className="panel">
          <p className="text-sm text-steel">Session with</p>
          <h1 className="mt-1 text-5xl font-black">
            {properName(`${booking.trainer.firstName} ${booking.trainer.lastName}`)}
          </h1>
          <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
            <dt className="font-semibold">Booking ID</dt>
            <dd className="break-all">{booking.id}</dd>
            <dt className="font-semibold">Status</dt>
            <dd>{bookingStatus(booking.status)}</dd>
            <dt className="font-semibold">Date</dt>
            <dd>{slotDay(booking.slot.slotDate)}</dd>
            <dt className="font-semibold">Time</dt>
            <dd>
              {clock(booking.slot.startTime)} to {clock(booking.slot.endTime)} IST
            </dd>
            <dt className="font-semibold">Duration</dt>
            <dd>
              {Math.round((end.getTime() - start.getTime()) / 60000)} minutes
            </dd>
            <dt className="font-semibold">Method / venue</dt>
            <dd>
              {modeLabel(booking.locationType)}
              {booking.addressText ? ` · ${booking.addressText}` : ""}
            </dd>
            <dt className="font-semibold">Final price</dt>
            <dd>{money(booking.totalAmount.toString())}</dd>
            <dt className="font-semibold">Payment</dt>
            <dd>
              {paymentStatus(booking.payment?.status)}
            </dd>
            {booking.payment?.gatewayPaymentId && (
              <>
                <dt className="font-semibold">Payment reference</dt>
                <dd className="break-all">
                  {booking.payment.gatewayPaymentId}
                </dd>
              </>
            )}
          </dl>
          <div className="mt-8 flex flex-wrap gap-3 print:hidden">
            <Link href="/bookings" className="button">
              My dashboard
            </Link>
            <Link
              href={`/trainers/${booking.trainer.slug}`}
              className="nav-pill"
            >
              Book this trainer again
            </Link>
            <a
              className="nav-pill"
              href={`data:text/calendar;charset=utf-8,${encodeURIComponent(calendar)}`}
              download={`trainrr-${booking.id}.ics`}
            >
              Add to calendar
            </a>
            <PrintReceiptButton />
          </div>
          <p className="mt-6 text-xs text-steel">
            Cancellation requests are subject to the policy shown before
            checkout.{" "}
            <Link className="underline" href="/cancellation-refunds">
              Review cancellation and refund information
            </Link>
            .
          </p>
        </section>
      </main>
    </>
  );
}
