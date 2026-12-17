"use client";
import { useState } from "react";
import { Hourglass, IndianRupee, Send } from "lucide-react";
import {
  Shell,
  Metrics,
  Notice,
  Empty,
  money,
  request,
  useResource,
} from "@/components/ui/marketplace";

type Data = {
  payoutPerHour: number | null;
  request: null | { amount: number; note: string | null; requestedAt: string };
  summary: { earned: number; pending: number; paid: number };
  payments: {
    id: string;
    status: string;
    trainerAmount: string;
    createdAt: string;
    booking: {
      slot: { slotDate: string; startTime: string; endTime: string };
      client: { firstName: string; lastName: string };
    };
  }[];
};

const STATUS: Record<string, string> = {
  REQUIRES_ACTION: "Awaiting payment",
  HELD_IN_ESCROW: "Held until the session",
  TRANSFERRED: "Paid to you",
  REFUND_PENDING: "Refund in progress",
  REFUNDED: "Refunded to client",
  FAILED: "Payment failed",
};

function PayoutCard({ data, reload }: { data: Data; reload: () => void }) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send() {
    setBusy(true);
    setError("");
    try {
      await request("/api/trainers/payouts", "POST", { amount: Number(amount), note });
      setOpen(false);
      setAmount("");
      setNote("");
      reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't send your request.");
    } finally {
      setBusy(false);
    }
  }
  async function withdraw() {
    setBusy(true);
    try {
      await request("/api/trainers/payouts", "DELETE");
      reload();
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel mb-6">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <p className="text-sm font-semibold text-slate-500">Your payout</p>
          {data.payoutPerHour != null ? (
            <p className="mt-1 text-4xl font-black tracking-tight">
              {money(data.payoutPerHour)}
              <span className="ml-2 text-base font-semibold text-slate-500">per hour of session</span>
            </p>
          ) : (
            <p className="mt-1 text-xl font-bold">Being set by the Trainrr team</p>
          )}
          <p className="mt-2 max-w-lg text-sm text-slate-500">
            This is what you receive for every hour you train, paid after the session is completed.
            Changes apply to bookings made after the change.
          </p>
        </div>
        {!data.request && !open && (
          <button className="button" onClick={() => setOpen(true)}>
            <IndianRupee className="h-4 w-4" /> Request a different payout
          </button>
        )}
      </div>

      {data.request && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="flex items-center gap-2">
            <Hourglass className="h-4 w-4" />
            You asked for <strong>{money(data.request.amount)} per hour</strong> on{" "}
            {data.request.requestedAt.slice(0, 10)}. The team will reply in your notifications.
          </p>
          <button className="nav-pill" disabled={busy} onClick={withdraw}>
            Withdraw request
          </button>
        </div>
      )}

      {open && (
        <div className="mt-5 grid gap-4 rounded-xl border border-slate-200 p-4 sm:grid-cols-[12rem_1fr]">
          <label className="field">
            Payout you want (₹ per hour)
            <input
              type="number"
              min={100}
              inputMode="numeric"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 700"
            />
          </label>
          <label className="field">
            Why? (optional)
            <input
              value={note}
              maxLength={500}
              onChange={(e) => setNote(e.target.value)}
              placeholder="New certification, more experience, high demand…"
            />
          </label>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <button className="button" disabled={busy || !(Number(amount) >= 100)} onClick={send}>
              <Send className="h-4 w-4" /> Send request
            </button>
            <button className="nav-pill" onClick={() => setOpen(false)}>
              Cancel
            </button>
          </div>
          {error && <p className="text-sm text-red-700 sm:col-span-2">{error}</p>}
        </div>
      )}
    </section>
  );
}

export default function Page() {
  const { data, error, loading, reload } = useResource<Data>("/api/trainers/payouts");
  return (
    <Shell title="Your earnings" subtitle="What you've earned from your sessions and what's still on its way.">
      <Notice error={error} />
      {loading ? (
        <Empty>Loading earnings…</Empty>
      ) : (
        data && (
          <>
            <PayoutCard data={data} reload={reload} />
            <Metrics
              items={{
                "Total earned": money(data.summary.earned),
                "On its way": money(data.summary.pending),
                "Paid to you": money(data.summary.paid),
              }}
            />
            {data.payments.length ? (
              data.payments.map((p) => (
                <article key={p.id} className="panel mb-3 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-bold">
                      {p.booking.client.firstName} {p.booking.client.lastName}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {p.booking.slot.slotDate.slice(0, 10)} · {p.booking.slot.startTime}–
                      {p.booking.slot.endTime} IST
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-black">{money(p.trainerAmount)}</p>
                    <span className="badge">{STATUS[p.status] ?? p.status}</span>
                  </div>
                </article>
              ))
            ) : (
              <Empty>No sessions paid yet. Your earnings appear here after a client pays.</Empty>
            )}
          </>
        )
      )}
    </Shell>
  );
}
