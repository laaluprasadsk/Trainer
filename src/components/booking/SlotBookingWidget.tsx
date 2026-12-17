"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { money, Notice, request } from "../ui/marketplace";
import { pricing, rateFor } from "@/lib/booking-domain";
import { modeLabel } from "@/lib/format";
type Options = {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  name: string;
  handler: (r: Record<string, string>) => void;
  modal: { ondismiss: () => void };
};
type PaymentFailure = {
  error?: { description?: string };
};
type RazorpayCheckout = {
  open: () => void;
  on: (
    event: "payment.failed",
    handler: (response: PaymentFailure) => void,
  ) => void;
};
declare global {
  interface Window {
    Razorpay: new (options: Options) => RazorpayCheckout;
  }
}
export function SlotBookingWidget({
  trainerName,
  hourlyRate,
  slots,
  modes,
}: {
  trainerId: string;
  trainerName: string;
  hourlyRate: number;
  slots: { id: string; date: string; startTime: string; endTime: string }[];
  modes: string[];
}) {
  const dates = [...new Set(slots.map((s) => s.date))];
  const [date, setDate] = useState(dates[0] || "");
  const [selected, setSelected] = useState("");
  const [mode, setMode] = useState(modes[0] || "");
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const slot = slots.find((s) => s.id === selected);
  const quote = slot
    ? pricing(hourlyRate, slot.startTime, slot.endTime, undefined, undefined, mode)
    : null;
  const durationMinutes = slot
    ? Number(slot.endTime.slice(0, 2)) * 60 +
      Number(slot.endTime.slice(3, 5)) -
      (Number(slot.startTime.slice(0, 2)) * 60 +
        Number(slot.startTime.slice(3, 5)))
    : 0;
  async function checkout() {
    if (!user) {
      router.push("/login");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const order = await request<{
        bookingId: string;
        key: string;
        orderId: string;
        amount: number;
        currency: string;
      }>("/api/bookings/checkout", "POST", {
        slotId: selected,
        locationType: mode,
        addressText: address,
      });
      if (!window.Razorpay)
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => resolve();
          script.onerror = () =>
            reject(
              new Error(
                "Payment window could not load. Check your connection and retry.",
              ),
            );
          document.body.appendChild(script);
        });
      const razorpay = new window.Razorpay({
        key: order.key,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: "Trainrr",
        modal: {
          ondismiss: () => {
            setBusy(false);
            setMessage(
              "Checkout closed. Your reservation expires after 10 minutes.",
            );
          },
        },
        handler: async (result) => {
          try {
            const data = await request<{ booking: { status: string } }>(
              "/api/bookings/verify",
              "POST",
              result,
            );
            setMessage(
              data.booking.status === "CONFIRMED"
                ? "Your session is confirmed. View it in My dashboard."
                : "Payment received; your booking needs refund review. See your dashboard.",
            );
            if (data.booking.status === "CONFIRMED")
              router.push(`/bookings/${order.bookingId}?confirmed=1`);
            else router.push(`/bookings/${order.bookingId}`);
          } catch (e) {
            setError(
              e instanceof Error
                ? e.message
                : "Payment verification pending. Check your bookings before retrying.",
            );
          } finally {
            setBusy(false);
          }
        },
      });
      razorpay.on("payment.failed", (response) => {
        setBusy(false);
        setMessage("");
        setError(
          response.error?.description ||
            "Payment failed. Retry before your reservation expires.",
        );
      });
      razorpay.open();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Checkout failed.");
      setBusy(false);
    }
  }
  return (
    <section className="space-y-5 rounded-3xl bg-white p-6 ring-1 ring-rubber/10">
      <div>
        <h2 className="text-3xl">Book a session</h2>
        <p className="mt-1 text-sm text-steel">
          With {trainerName} · {money(hourlyRate).replace(".00", "")} per hour
          {modes.includes("ONLINE") && (
            <>
              {" "}· online{" "}
              {money(rateFor(hourlyRate, "ONLINE")).replace(".00", "")}
            </>
          )}
        </p>
      </div>
      <Notice error={error} message={message} />
      {!slots.length ? (
        <div className="rounded-2xl bg-chalk p-5 text-sm text-steel">
          <p className="font-semibold text-rubber">No open slots right now.</p>
          <p className="mt-1">
            New times are added every week. Check back soon or browse other
            trainers.
          </p>
          <Link href="/trainers" className="nav-pill mt-4 inline-flex">
            Browse trainers
          </Link>
        </div>
      ) : (
        <>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Pick a day</legend>
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              {dates.map((d) => {
                const on = d === date;
                const day = new Date(`${d}T00:00:00+05:30`);
                return (
                  <button
                    key={d}
                    type="button"
                    data-date={d}
                    onClick={() => {
                      setDate(d);
                      setSelected("");
                    }}
                    aria-pressed={on}
                    className={`flex w-16 shrink-0 flex-col items-center rounded-2xl py-2.5 transition ${
                      on
                        ? "bg-rubber text-chalk"
                        : "bg-chalk text-rubber hover:bg-chalk-deep"
                    }`}
                  >
                    <span className={`text-xs ${on ? "text-chalk/60" : "text-steel"}`}>
                      {new Intl.DateTimeFormat("en-IN", { weekday: "short", timeZone: "Asia/Kolkata" }).format(day)}
                    </span>
                    <span className="font-display text-2xl font-black leading-tight">
                      {new Intl.DateTimeFormat("en-IN", { day: "numeric", timeZone: "Asia/Kolkata" }).format(day)}
                    </span>
                    <span className={`text-xs ${on ? "text-chalk/60" : "text-steel"}`}>
                      {new Intl.DateTimeFormat("en-IN", { month: "short", timeZone: "Asia/Kolkata" }).format(day)}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Pick a time</legend>
            <div className="grid grid-cols-2 gap-2">
              {slots
                .filter((s) => s.date === date)
                .map((s) => {
                  const on = selected === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelected(s.id)}
                      aria-pressed={on}
                      className={`rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                        on
                          ? "bg-rubber text-chalk"
                          : "bg-white ring-1 ring-rubber/15 hover:ring-rubber"
                      }`}
                    >
                      {clock(s.startTime)}
                    </button>
                  );
                })}
            </div>
          </fieldset>
          <label className="field">
            Where
            <select value={mode} onChange={(e) => setMode(e.target.value)}>
              {modes.map((m) => (
                <option key={m} value={m}>
                  {modeLabel(m)}
                  {m === "ONLINE" ? " (half price)" : ""}
                </option>
              ))}
            </select>
          </label>
          {mode !== "ONLINE" && (
            <label className="field">
              Session address
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                maxLength={500}
                placeholder="Flat, street, area"
                autoComplete="street-address"
              />
            </label>
          )}
          {slot && quote && (
            <dl className="space-y-2 rounded-2xl bg-chalk p-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-steel">When</dt>
                <dd className="text-right font-semibold">
                  {new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kolkata" }).format(new Date(`${slot.date}T00:00:00+05:30`))}
                  , {clock(slot.startTime)} to {clock(slot.endTime)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-steel">Length</dt>
                <dd className="font-semibold">{durationMinutes} minutes</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-steel">Where</dt>
                <dd className="font-semibold">{modeLabel(mode)}</dd>
              </div>
            </dl>
          )}
          <div className="flex items-end justify-between border-t border-rubber/10 pt-4">
            <span className="text-sm font-semibold">Total</span>
            <span className="font-display text-4xl font-black leading-none">
              {quote ? money(quote.totalAmount).replace(".00", "") : "—"}
            </span>
          </div>
          <button
            disabled={busy || isLoading || !selected || !mode}
            onClick={checkout}
            className="button w-full py-4 text-base"
          >
            {busy
              ? "Payment in progress…"
              : selected
                ? "Pay securely"
                : "Pick a time to continue"}
          </button>
          <p className="text-xs leading-relaxed text-steel">
            Your slot is held for 10 minutes while you pay. Cancel at least 24
            hours before for a refund.{" "}
            <Link className="underline" href="/cancellation-refunds">
              Refund policy
            </Link>
          </p>
        </>
      )}
    </section>
  );
}

/** "18:30" -> "6:30 pm" */
function clock(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h! >= 12 ? "pm" : "am";
  return `${((h! + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${suffix}`;
}
