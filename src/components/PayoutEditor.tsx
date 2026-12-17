"use client";
import { useState } from "react";
import { money, request } from "@/components/ui/marketplace";

/** Admin control: set what a trainer receives per hour, and answer their requests. */
export function PayoutEditor({
  trainerId,
  hourlyRate,
  payoutPerHour,
  requestAmount,
  requestNote,
  onSaved,
}: {
  trainerId: string;
  hourlyRate: string;
  payoutPerHour: string | null;
  requestAmount: string | null;
  requestNote: string | null;
  onSaved: () => void;
}) {
  const [value, setValue] = useState(payoutPerHour ? String(Number(payoutPerHour)) : "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(body: Record<string, unknown>) {
    setBusy(true);
    setError("");
    try {
      await request("/api/admin/payout", "POST", { trainerId, ...body });
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't save the payout.");
    } finally {
      setBusy(false);
    }
  }

  const price = Number(hourlyRate);
  const amount = Number(value);
  const valid = value !== "" && amount >= 0 && amount <= price;

  return (
    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
      <div className="flex flex-wrap items-end gap-3">
        <label className="field min-w-[12rem] flex-1">
          Trainer payout per hour (₹)
          <input
            type="number"
            min={0}
            max={price}
            inputMode="numeric"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Not set yet"
          />
        </label>
        <button
          className="button"
          disabled={busy || !valid || amount === Number(payoutPerHour)}
          onClick={() => save({ amount })}
        >
          Save payout
        </button>
      </div>
      <p className="mt-2 text-slate-500">
        Session price {money(hourlyRate)} per hour.
        {valid && ` Trainrr keeps ${money(price - amount)} per hour.`}
        {!payoutPerHour && " Until you set this, the platform default split is used."} Only you see
        this split; the trainer sees just their payout.
      </p>
      {requestAmount && (
        <div className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-3">
          <p className="font-semibold text-amber-900">
            Asked for {money(requestAmount)} per hour
          </p>
          {requestNote && <p className="mt-1 text-amber-900">“{requestNote}”</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              className="button"
              disabled={busy || Number(requestAmount) > price}
              onClick={() => save({ amount: Number(requestAmount) })}
            >
              Accept {money(requestAmount)}
            </button>
            <button className="nav-pill" disabled={busy} onClick={() => save({ decline: true })}>
              Decline
            </button>
          </div>
          {Number(requestAmount) > price && (
            <p className="mt-2 text-amber-900">
              This is more than the session price, so it can&apos;t be accepted as is.
            </p>
          )}
        </div>
      )}
      {error && <p className="mt-2 text-red-700">{error}</p>}
    </div>
  );
}
