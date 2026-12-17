"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { request } from "../ui/marketplace";

type Options = {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  name: string;
  handler: (r: Record<string, string>) => void;
  modal: { ondismiss: () => void };
};
type RazorpayCheckout = {
  open: () => void;
  on: (
    event: "payment.failed",
    handler: (response: { error?: { description?: string } }) => void,
  ) => void;
};
declare global {
  interface Window {
    Razorpay: new (options: Options) => RazorpayCheckout;
  }
}

function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve();
  return new Promise<void>((resolve, reject) => {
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
}

/** Pays for a booking the trainer has accepted, then opens its page. */
export function PayButton({
  bookingId,
  label = "Pay now",
  className = "button",
}: {
  bookingId: string;
  label?: string;
  className?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function pay() {
    setBusy(true);
    setError("");
    try {
      const order = await request<{
        bookingId: string;
        key: string;
        orderId: string;
        amount: number;
        currency: string;
      }>("/api/bookings/checkout", "POST", { bookingId });
      await loadRazorpay();
      const razorpay = new window.Razorpay({
        key: order.key,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: "Trainrr",
        modal: { ondismiss: () => setBusy(false) },
        handler: async (result) => {
          try {
            const data = await request<{ booking: { status: string } }>(
              "/api/bookings/verify",
              "POST",
              result,
            );
            router.push(
              data.booking.status === "CONFIRMED"
                ? `/bookings/${bookingId}?confirmed=1`
                : `/bookings/${bookingId}`,
            );
            router.refresh();
          } catch (e) {
            setError(
              e instanceof Error
                ? e.message
                : "Payment verification pending. Check your bookings before retrying.",
            );
            setBusy(false);
          }
        },
      });
      razorpay.on("payment.failed", (response) => {
        setBusy(false);
        setError(
          response.error?.description ||
            "Payment failed. You can retry before the pay-by time.",
        );
      });
      razorpay.open();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Checkout failed.");
      setBusy(false);
    }
  }
  return (
    <div className="space-y-2">
      <button disabled={busy} onClick={pay} className={className}>
        {busy ? "Payment in progress…" : label}
      </button>
      {error && (
        <p role="alert" className="text-sm font-semibold text-plate-red">
          {error}
        </p>
      )}
    </div>
  );
}
