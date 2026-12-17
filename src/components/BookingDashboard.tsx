"use client";
import {
  bookingStatus,
  clock,
  modeLabel,
  paymentStatus,
  properName,
  slotDay,
} from "@/lib/format";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { CalendarDays, Check, MapPin, Receipt, Upload } from "lucide-react";
import { PayButton } from "./booking/PayButton";
import {
  Shell,
  Empty,
  Metrics,
  Notice,
  money,
  request,
  useResource,
} from "./ui/marketplace";
type Booking = {
  id: string;
  status: string;
  locationType: string;
  totalAmount: string;
  trainerPayout: string;
  createdAt: string;
  expiresAt: string | null;
  sessionOtp?: string | null;
  area?: string | null;
  addressText?: string | null;
  distanceKm?: number | null;
  trainerResponseNote?: string | null;
  slot: { slotDate: string; startTime: string; endTime: string };
  trainer: { id: string; firstName: string; lastName: string; slug: string };
  client: { firstName: string; lastName: string };
  payment: null | {
    status: string;
    gatewayPaymentId: string | null;
    gatewayOrderId: string;
  };
  review: null | { rating: number };
};
export function BookingDashboard({ trainer = false }: { trainer?: boolean }) {
  const { data, error, loading, reload } = useResource<{
    bookings: Booking[];
    overview: Record<string, string | number>;
  }>("/api/bookings");
  const notifications = useResource<{
    notifications: {
      id: string;
      message: string;
      href: string | null;
      read: boolean;
      createdAt: string;
    }[];
  }>("/api/notifications");
  const [tab, setTab] = useState("Upcoming");
  const [message, setMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState("");
  const [otp, setOtp] = useState<Record<string, string>>({});
  const [declining, setDeclining] = useState("");
  const [declineNote, setDeclineNote] = useState("");
  const [cancel, setCancel] = useState("");
  const [review, setReview] = useState("");
  const [reschedule, setReschedule] = useState("");
  const [replacement, setReplacement] = useState("");
  const [replacementSlots, setReplacementSlots] = useState<
    { id: string; date: string; startTime: string; endTime: string }[]
  >([]);
  const rows = data?.bookings || [];
  const cancelled = (b: Booking) =>
    b.status.startsWith("CANCELLED") ||
    b.status === "DECLINED" ||
    (["REQUESTED", "PENDING_PAYMENT"].includes(b.status) &&
      !!b.expiresAt &&
      new Date(b.expiresAt) < new Date());
  const open = (b: Booking) => b.status === "REQUESTED" && !cancelled(b);
  const filtered = rows
    .filter((b) =>
    tab === "Payments"
      ? !!b.payment
      : tab === "Completed"
        ? b.status === "COMPLETED"
        : tab === "Cancelled"
          ? cancelled(b)
          : !cancelled(b) && b.status !== "COMPLETED",
    )
    // Requests waiting on the trainer go first.
    .sort((a, b) => Number(open(b)) - Number(open(a)));
  async function action(id: string, action: string, details?: object) {
    setBusy(id);
    setActionError("");
    try {
      await request("/api/bookings", "PATCH", { id, action, ...details });
      setMessage(
        action === "ACCEPT"
          ? "Request accepted. The client has 2 hours to pay, then the session is confirmed."
          : action === "DECLINE"
            ? "Request declined. The client was not charged."
            : action === "COMPLETE"
          ? "Session completed."
          : action === "START"
            ? "Code verified. Session started."
            : action === "RESCHEDULE"
              ? "Booking rescheduled."
              : "Booking cancelled.",
      );
      setCancel("");
      setDeclining("");
      setDeclineNote("");
      setReschedule("");
      setReplacement("");
      await reload();
      await notifications.reload();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Unable to update.");
    } finally {
      setBusy("");
    }
  }
  async function openReschedule(booking: Booking) {
    setBusy(booking.id);
    setActionError("");
    try {
      const result = await request<{
        slots: {
          id: string;
          date: string;
          startTime: string;
          endTime: string;
        }[];
      }>(
        `/api/trainers/availability?trainerId=${encodeURIComponent(booking.trainer.id)}`,
      );
      const duration = (time: string) =>
        Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
      const currentDuration =
        duration(booking.slot.endTime) - duration(booking.slot.startTime);
      setReplacementSlots(
        result.slots.filter(
          (slot) =>
            duration(slot.endTime) - duration(slot.startTime) ===
            currentDuration,
        ),
      );
      setReschedule(booking.id);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Unable to load replacement times.",
      );
    } finally {
      setBusy("");
    }
  }
  async function submitReview(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(review);
    try {
      await request("/api/reviews", "POST", {
        ...Object.fromEntries(new FormData(e.currentTarget)),
        bookingId: review,
      });
      setReview("");
      setMessage("Thank you for your review.");
      await reload();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Unable to submit.");
    } finally {
      setBusy("");
    }
  }
  async function markNotificationsRead(id?: string) {
    const previous = notifications.data;
    notifications.setData((current) =>
      current
        ? {
            notifications: current.notifications.map((notification) =>
              !id || notification.id === id
                ? { ...notification, read: true }
                : notification,
            ),
          }
        : current,
    );
    try {
      await request("/api/notifications", "PATCH", id ? { id } : {});
    } catch (error) {
      notifications.setData(previous);
      setActionError(
        error instanceof Error
          ? error.message
          : "Unable to update notifications.",
      );
    }
  }
  return (
    <Shell
      title={
        trainer
          ? "Your coaching, in motion."
          : "Make progress, one session at a time."
      }
      subtitle="Manage your sessions and payment history. All session times are Asia/Kolkata."
    >
      <Notice error={error || actionError} message={message} />
      <Metrics items={data?.overview || {}} />
      {trainer && <TrainerSetup overview={data?.overview} />}
      <div
        className="mb-6 inline-flex flex-wrap gap-1 rounded-2xl border border-rubber/10 bg-white p-1"
        role="tablist"
      >
        {["Upcoming", "Completed", "Cancelled", "Payments"].map((t) => {
          const count = rows.filter((b) =>
            t === "Payments"
              ? !!b.payment
              : t === "Completed"
                ? b.status === "COMPLETED"
                : t === "Cancelled"
                  ? cancelled(b)
                  : !cancelled(b) && b.status !== "COMPLETED",
          ).length;
          return (
            <button
              role="tab"
              aria-selected={tab === t}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                tab === t
                  ? "bg-rubber text-white"
                  : "text-steel hover:bg-chalk"
              }`}
              key={t}
              onClick={() => setTab(t)}
            >
              {t}
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] ${
                  tab === t
                    ? "bg-bolt text-rubber"
                    : "bg-chalk text-steel"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
      {loading && !data ? (
        <div className="space-y-4">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-3xl bg-chalk-deep"
            />
          ))}
        </div>
      ) : !filtered.length ? (
        <Empty icon={tab === "Payments" ? Receipt : CalendarDays}>
          <h2 className="text-2xl font-extrabold text-rubber">
            {tab === "Upcoming"
              ? trainer
                ? "No upcoming sessions yet"
                : "Your first session is one tap away"
              : `No ${tab.toLowerCase()} sessions yet`}
          </h2>
          <p className="mt-2 max-w-sm text-sm">
            {tab === "Upcoming"
              ? trainer
                ? "Publish your availability so clients can book you once you're approved."
                : "Pick a verified trainer, choose a time and pay securely. Your sessions show up here."
              : tab === "Payments"
                ? "Receipts for every payment will appear here."
                : "Sessions move here automatically."}
          </p>
          {tab === "Upcoming" && (
            <Link
              href={trainer ? "/schedule" : "/trainers"}
              className="button mt-6"
            >
              {trainer ? "Publish availability" : "Find a trainer"}
            </Link>
          )}
        </Empty>
      ) : (
        <div className="space-y-4">
          {filtered.map((b) => (
            <article
              className="panel transition hover:shadow-lg hover:shadow-rubber/10"
              key={b.id}
            >
              <div className="flex flex-col sm:flex-row justify-between gap-5">
                <div className="flex min-w-0 gap-4">
                  <DateBlock date={b.slot.slotDate} />
                  <div className="min-w-0">
                    <span className="badge">
                      {cancelled(b) &&
                      ["REQUESTED", "PENDING_PAYMENT"].includes(b.status)
                        ? "Expired"
                        : trainer && b.status === "REQUESTED"
                          ? "New request"
                          : bookingStatus(b.status)}
                    </span>
                    <h2 className="text-3xl font-extrabold mt-3">
                      {properName(
                        trainer
                          ? `${b.client.firstName} ${b.client.lastName}`
                          : `${b.trainer.firstName} ${b.trainer.lastName}`,
                      )}
                    </h2>
                    <p className="text-sm text-steel mt-2">
                      {slotDay(b.slot.slotDate)} · {clock(b.slot.startTime)} to{" "}
                      {clock(b.slot.endTime)}
                    </p>
                    <p className="text-sm text-steel mt-1">
                      {modeLabel(b.locationType)} ·{" "}
                      {money(trainer ? b.trainerPayout : b.totalAmount)}
                      {trainer ? " for you" : ""}
                    </p>
                    {trainer && b.locationType !== "ONLINE" && b.area && (
                      <p className="mt-3 inline-flex items-center gap-2 rounded-xl bg-chalk px-3 py-2 text-sm font-semibold text-rubber">
                        <MapPin className="h-4 w-4 text-plate-red" />
                        {b.area.replace(", Bengaluru", "")}
                        {b.distanceKm === 0
                          ? " · your area"
                          : b.distanceKm != null
                            ? ` · about ${b.distanceKm} km from you`
                            : ""}
                      </p>
                    )}
                    {trainer && b.addressText && (
                      <p className="mt-2 text-sm text-steel">{b.addressText}</p>
                    )}
                    {open(b) && b.expiresAt && (
                      <p className="mt-2 text-sm font-semibold text-plate-red">
                        {trainer ? "Answer" : `Waiting for ${properName(b.trainer.firstName)} to answer.`}{" "}
                        {trainer ? "by" : "Closes"} {deadline(b.expiresAt)}
                      </p>
                    )}
                    {!trainer &&
                      b.status === "PENDING_PAYMENT" &&
                      !cancelled(b) &&
                      b.expiresAt && (
                        <p className="mt-2 text-sm font-semibold text-plate-green">
                          Accepted. Pay by {deadline(b.expiresAt)} to lock it in.
                        </p>
                      )}
                    {b.status === "DECLINED" && b.trainerResponseNote && (
                      <p className="mt-2 text-sm text-steel">
                        Note: {b.trainerResponseNote}
                      </p>
                    )}
                    <p className="text-xs text-steel break-all mt-2">
                      Booking {b.id}
                    </p>
                    {!trainer && (
                      <Link
                        className="mt-2 inline-block text-sm text-plate-green underline"
                        href={`/bookings/${b.id}`}
                      >
                        View booking details
                      </Link>
                    )}
                    <p className="text-xs text-steel break-all mt-2">
                      Payment:{" "}
                      {paymentStatus(b.payment?.status)}
                      {b.payment?.gatewayPaymentId
                        ? ` · ${b.payment.gatewayPaymentId}`
                        : ""}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-start gap-3">
                  {trainer && open(b) && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        disabled={busy === b.id}
                        className="button"
                        onClick={() => action(b.id, "ACCEPT")}
                      >
                        Accept
                      </button>
                      <button
                        disabled={busy === b.id}
                        className="nav-pill"
                        onClick={() => setDeclining(b.id)}
                      >
                        Decline
                      </button>
                    </div>
                  )}
                  {!trainer &&
                    b.status === "PENDING_PAYMENT" &&
                    !cancelled(b) && (
                      <PayButton
                        bookingId={b.id}
                        label={`Pay ${money(b.totalAmount).replace(".00", "")}`}
                      />
                    )}
                  {!cancelled(b) &&
                    (["CONFIRMED", "PENDING_PAYMENT"].includes(b.status) ||
                      (!trainer && b.status === "REQUESTED")) && (
                      <button
                        className="nav-pill"
                        onClick={() => setCancel(b.id)}
                      >
                        {b.status === "REQUESTED" ? "Cancel request" : "Cancel session"}
                      </button>
                    )}
                  {trainer && b.status === "CONFIRMED" && (
                    <form
                      className="flex items-center gap-2"
                      onSubmit={(e) => {
                        e.preventDefault();
                        action(b.id, "START", { otp: otp[b.id] || "" });
                      }}
                    >
                      <label className="sr-only" htmlFor={`otp-${b.id}`}>
                        Client session code
                      </label>
                      <input
                        id={`otp-${b.id}`}
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        pattern="\d{4}"
                        maxLength={4}
                        required
                        placeholder="0000"
                        className="w-24 rounded-[10px] border border-rubber/15 bg-white px-3 py-2.5 text-center font-mono tracking-[0.3em]"
                        value={otp[b.id] || ""}
                        onChange={(e) =>
                          setOtp({
                            ...otp,
                            [b.id]: e.target.value.replace(/\D/g, ""),
                          })
                        }
                      />
                      <button disabled={busy === b.id} className="button">
                        Start session
                      </button>
                    </form>
                  )}
                  {trainer && b.status === "IN_PROGRESS" && (
                    <button
                      disabled={busy === b.id}
                      className="button"
                      onClick={() => action(b.id, "COMPLETE")}
                    >
                      Mark completed
                    </button>
                  )}
                  {!trainer && b.status === "CONFIRMED" && b.sessionOtp && (
                    <span className="rounded-xl bg-chalk px-3 py-2 text-sm font-semibold text-rubber">
                      Session code:{" "}
                      <span className="font-mono tracking-widest">
                        {b.sessionOtp}
                      </span>
                    </span>
                  )}
                  {!trainer && b.status === "CONFIRMED" && (
                    <button
                      disabled={busy === b.id}
                      className="nav-pill"
                      onClick={() => openReschedule(b)}
                    >
                      Reschedule
                    </button>
                  )}
                  {!trainer && b.status === "COMPLETED" && !b.review && (
                    <button className="button" onClick={() => setReview(b.id)}>
                      Leave a review
                    </button>
                  )}
                  {b.review && <span>★ {b.review.rating}/5</span>}
                </div>
              </div>
              {declining === b.id && (
                <form
                  className="mt-5 border-t pt-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    action(b.id, "DECLINE", { note: declineNote });
                  }}
                >
                  <label className="field">
                    Note for the client (optional)
                    <input
                      value={declineNote}
                      maxLength={300}
                      onChange={(e) => setDeclineNote(e.target.value)}
                      placeholder="Too far for me that day. Try my Saturday slots."
                    />
                  </label>
                  <div className="mt-3 flex gap-2">
                    <button disabled={busy === b.id} className="button">
                      Decline request
                    </button>
                    <button
                      type="button"
                      className="nav-pill"
                      onClick={() => setDeclining("")}
                    >
                      Back
                    </button>
                  </div>
                </form>
              )}
              {cancel === b.id && (
                <div className="mt-5 border-t pt-4">
                  <p className="text-sm mb-3">
                    Cancel this session? Clients need 24 hours notice for
                    confirmed sessions. Captured payments enter refund review.
                  </p>
                  <button
                    disabled={busy === b.id}
                    className="button"
                    onClick={() => action(b.id, "CANCEL")}
                  >
                    Confirm cancellation
                  </button>
                  <button
                    className="nav-pill ml-2"
                    onClick={() => setCancel("")}
                  >
                    Keep session
                  </button>
                </div>
              )}
              {review === b.id && (
                <form onSubmit={submitReview} className="mt-5 grid gap-4">
                  <label className="field">
                    Rating
                    <select name="rating">
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          {n} stars
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    Your experience
                    <textarea name="comment" maxLength={2000} />
                  </label>
                  <button disabled={busy === b.id} className="button">
                    Submit review
                  </button>
                </form>
              )}
              {reschedule === b.id && (
                <div className="mt-5 border-t pt-4">
                  <p className="mb-3 text-sm">
                    Choose another available time of the same duration.
                    Rescheduling requires at least 24 hours notice.
                  </p>
                  {replacementSlots.length ? (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {replacementSlots.map((slot) => (
                        <button
                          key={slot.id}
                          className={
                            replacement === slot.id ? "button" : "nav-pill"
                          }
                          aria-pressed={replacement === slot.id}
                          onClick={() => setReplacement(slot.id)}
                        >
                          {slot.date} · {slot.startTime}–{slot.endTime}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-steel">
                      No replacement times of the same duration are available.
                    </p>
                  )}
                  <div className="mt-4 flex gap-2">
                    <button
                      className="button"
                      disabled={!replacement || busy === b.id}
                      onClick={() =>
                        action(b.id, "RESCHEDULE", { slotId: replacement })
                      }
                    >
                      Confirm new time
                    </button>
                    <button
                      className="nav-pill"
                      onClick={() => setReschedule("")}
                    >
                      Keep current time
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
      <section className="panel mt-8">
        <div className="flex justify-between gap-3">
          <h2 className="text-3xl font-extrabold">
            Notifications
            {!!notifications.data?.notifications.filter((item) => !item.read)
              .length && (
              <span className="badge ml-2">
                {
                  notifications.data.notifications.filter((item) => !item.read)
                    .length
                }{" "}
                unread
              </span>
            )}
          </h2>
          <button
            className="text-sm text-plate-green"
            disabled={
              !notifications.data?.notifications.some((item) => !item.read)
            }
            onClick={() => markNotificationsRead()}
          >
            Mark all read
          </button>
        </div>
        <Notice error={notifications.error} />
        {notifications.data?.notifications.length ? (
          notifications.data.notifications.map((n) => (
            <div
              key={n.id}
              className={`flex flex-col gap-1 border-b py-3 text-sm last:border-0 sm:flex-row sm:items-center sm:justify-between ${n.read ? "text-steel" : "font-semibold"}`}
            >
              <div>
                {n.href ? <Link href={n.href}>{n.message}</Link> : n.message}
                <p className="mt-1 text-xs font-normal text-steel/70">
                  {new Intl.DateTimeFormat("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short",
                    timeZone: "Asia/Kolkata",
                  }).format(new Date(n.createdAt))}
                </p>
              </div>
              {!n.read && (
                <button
                  className="text-left text-xs text-plate-green"
                  onClick={() => markNotificationsRead(n.id)}
                >
                  Mark as read
                </button>
              )}
            </div>
          ))
        ) : (
          <p className="text-sm text-steel mt-4">You are all caught up.</p>
        )}
      </section>
    </Shell>
  );
}

/** Deadline in IST, e.g. "today, 6:30 pm" or "Fri 19 Dec, 9:00 am". */
function deadline(iso: string) {
  const d = new Date(iso);
  const day = (x: Date) =>
    new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(x);
  const time = new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(d);
  if (day(d) === day(new Date())) return `today, ${time}`;
  return `${new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kolkata" }).format(d)}, ${time}`;
}

function DateBlock({ date }: { date: string }) {
  const d = new Date(`${date.slice(0, 10)}T00:00:00+05:30`);
  const part = (o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...o }).format(
      d,
    );
  return (
    <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-rubber text-white">
      <span className="text-[10px] font-bold uppercase tracking-wider text-bolt">
        {part({ month: "short" })}
      </span>
      <span className="text-2xl font-black leading-none">
        {part({ day: "numeric" })}
      </span>
    </div>
  );
}
function TrainerSetup({
  overview,
}: {
  overview?: Record<string, string | number>;
}) {
  const status = String(overview?.Verification || "");
  const approved = status === "APPROVED";
  const steps = [
    { done: true, label: "Account created", href: "/verify-account" },
    {
      done: status === "PENDING" || approved,
      label: "Profile & certificates submitted",
      href: "/dashboard/profile",
    },
    {
      done: approved,
      label: "Approved by Trainrr",
      href: "/dashboard/profile",
    },
    { done: false, label: "Publish availability", href: "/schedule" },
  ];
  if (approved) return null;
  return (
    <section className="panel mb-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold">Get listed on Trainrr</h2>
          <p className="text-sm text-steel">
            Clients can find and book you once these are done.
          </p>
        </div>
        <Link href="/dashboard/profile" className="button">
          <Upload className="h-4 w-4" /> Upload certificates
        </Link>
      </div>
      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <li key={s.label}>
            <Link
              href={s.href}
              className={`flex h-full items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold ${
                s.done
                  ? "border-rubber/15 bg-chalk text-rubber"
                  : "border-rubber/10 text-steel hover:border-bolt/50"
              }`}
            >
              <span
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-black ${
                  s.done ? "bg-rubber text-white" : "bg-chalk"
                }`}
              >
                {s.done ? <Check className="h-4 w-4" /> : i + 1}
              </span>
              {s.label}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
