"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { money, Notice, request } from "../ui/marketplace";
import { pricing, rateFor } from "@/lib/booking-domain";
import { modeLabel } from "@/lib/format";
import { SERVICE_AREAS, isServiceArea } from "@/lib/service-areas";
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
  const [area, setArea] = useState("");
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
  useEffect(() => {
    if (user?.role !== "CLIENT") return;
    request<{ profile: { defaultLocationName?: string | null } }>(
      "/api/client/profile",
    )
      .then(({ profile }) => {
        const saved = profile.defaultLocationName || "";
        if (isServiceArea(saved)) setArea((current) => current || saved);
      })
      .catch(() => {});
  }, [user?.role]);
  async function sendRequest() {
    if (!user) {
      router.push("/login");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const sent = await request<{ bookingId: string }>(
        "/api/bookings/request",
        "POST",
        { slotId: selected, locationType: mode, addressText: address, area },
      );
      router.push(`/bookings/${sent.bookingId}?requested=1`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not send the request.");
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
              Your area
              <select value={area} onChange={(e) => setArea(e.target.value)}>
                <option value="">Choose your area</option>
                {SERVICE_AREAS.map((a) => (
                  <option key={a} value={a}>
                    {a.replace(", Bengaluru", "")}
                  </option>
                ))}
              </select>
            </label>
          )}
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
            disabled={
              busy ||
              isLoading ||
              !selected ||
              !mode ||
              (mode !== "ONLINE" && !area)
            }
            onClick={sendRequest}
            className="button w-full py-4 text-base"
          >
            {busy
              ? "Sending request…"
              : !selected
                ? "Pick a time to continue"
                : mode !== "ONLINE" && !area
                  ? "Choose your area to continue"
                  : "Send booking request"}
          </button>
          <p className="text-xs leading-relaxed text-steel">
            Nothing is charged now. {trainerName.split(" ")[0]} checks your
            area and accepts, then you have 2 hours to pay and lock the slot.
            Cancel a paid session at least 24 hours before for a refund.{" "}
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
