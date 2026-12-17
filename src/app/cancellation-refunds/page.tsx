import type { Metadata } from "next";
import { PolicyPage } from "@/components/PolicyPage";

export const metadata: Metadata = {
  title: "Cancellation and refunds",
  description: "How cancellations and refunds work for Trainrr sessions.",
};

export default function CancellationRefundsPage() {
  return (
    <PolicyPage
      title="Cancellation and Refund Policy"
      intro="How cancellations and refunds work for sessions booked on Trainrr."
      sections={[
        {
          title: "Before payment",
          body: "An unpaid reservation is held for approximately ten minutes. If payment is not completed before the hold expires, the slot becomes available again.",
        },
        {
          title: "Client cancellation",
          body: "Clients can cancel a confirmed session at least 24 hours before its scheduled start. The checkout and booking dashboard show this rule before cancellation.",
        },
        {
          title: "Refund processing",
          body: "A captured payment for an eligible cancelled booking enters refund review. The payment is shown as refund pending until the payment provider confirms that the refund was processed. Bank posting times are controlled by the payment provider and issuing bank.",
        },
        {
          title: "Trainer cancellation and disputes",
          body: "Trainer cancellations and exceptional circumstances require platform review. Contact support with the booking ID. Partial refunds are decided case by case after our team reviews what happened.",
        },
      ]}
    />
  );
}
