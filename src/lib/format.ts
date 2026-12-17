/** Display helpers so raw database values never reach the screen. */

export const SESSION_MODES = [
  { value: "ONLINE", label: "Online" },
  { value: "CLIENT_HOME", label: "At your home" },
  { value: "TRAINER_GYM", label: "Trainer's gym" },
  { value: "PUBLIC_PARK", label: "Public park" },
] as const;

export function modeLabel(mode: string) {
  return (
    SESSION_MODES.find((m) => m.value === mode)?.label ??
    humanize(mode)
  );
}

/** "STRENGTH_TRAINING" -> "Strength training"; other text is left alone. */
export function humanize(value: string) {
  return /^[A-Z0-9_]+$/.test(value)
    ? value.charAt(0) + value.slice(1).toLowerCase().replaceAll("_", " ")
    : value;
}

/** "praveen kumar" -> "Praveen Kumar". Keeps existing capitals (e.g. "S K"). */
export function properName(value: string) {
  return value
    .trim()
    .split(/\s+/)
    .map((w) => (w ? w[0]!.toUpperCase() + w.slice(1) : w))
    .join(" ");
}

const IST = "Asia/Kolkata";

/** "Fri, 18 Dec" */
export function dayLabel(value: string | Date) {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: IST,
  }).format(new Date(value));
}

/** "6:30 am" */
export function timeLabel(value: string | Date) {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: IST,
  }).format(new Date(value));
}

/** "Fri, 18 Dec, 6:30 am" */
export function slotLabel(value: string | Date) {
  return `${dayLabel(value)}, ${timeLabel(value)}`;
}

/** Bumper-plate colour per training goal, same as the landing page. */
export const GOAL_PLATE: Record<string, string> = {
  "Strength & Conditioning": "bg-plate-red",
  Hypertrophy: "bg-plate-blue",
  "Fat Loss": "bg-plate-yellow",
  Calisthenics: "bg-plate-green",
  Yoga: "bg-plate-white ring-1 ring-rubber/25",
  "Post-Rehab": "bg-plate-grey",
};

export const goalPlate = (goal: string) =>
  GOAL_PLATE[goal] ?? "bg-plate-grey";

const BOOKING_STATUS: Record<string, string> = {
  PENDING_PAYMENT: "Accepted, pay to confirm",
  REQUESTED: "Waiting for trainer",
  DECLINED: "Declined",
  CONFIRMED: "Confirmed",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  CANCELLED_BY_CLIENT: "Cancelled by client",
  CANCELLED_BY_TRAINER: "Cancelled by trainer",
  EXPIRED: "Expired",
  NO_SHOW: "No-show",
  REFUND_PENDING: "Refund pending",
  REFUNDED: "Refunded",
  DISPUTED: "Under review",
};
export const bookingStatus = (s: string) => BOOKING_STATUS[s] ?? humanize(s);

const PAYMENT_STATUS: Record<string, string> = {
  CREATED: "Started",
  REQUIRES_ACTION: "Awaiting payment",
  AUTHORIZED: "Authorised",
  CAPTURED: "Paid",
  HELD_IN_ESCROW: "Paid",
  TRANSFERRED: "Paid",
  FAILED: "Failed",
  REFUND_PENDING: "Refund pending",
  REFUNDED: "Refunded",
  PARTIALLY_REFUNDED: "Partly refunded",
};
export const paymentStatus = (s?: string | null) =>
  s ? (PAYMENT_STATUS[s] ?? humanize(s)) : "Not started";

/** "18:30" -> "6:30 pm" */
export function clock(hhmm: string) {
  const [h = 0, m = 0] = hhmm.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h >= 12 ? "pm" : "am"}`;
}

/** A slot's calendar date (stored as UTC midnight) -> "Fri, 18 Dec 2026" */
export function slotDay(value: string | Date) {
  const iso = typeof value === "string" ? value : value.toISOString();
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));
}

/** Same plate colours, but never white, for decoration on dark backgrounds. */
export const goalBlob = (goal: string) =>
  goal === "Yoga" ? "bg-plate-green" : goalPlate(goal);
