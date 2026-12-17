/**
 * Trainrr sets every trainer's session price. Trainers cannot type their own.
 * Base by years of experience, plus a bonus per admin-approved certificate.
 */
export const PRICE_TIERS = [
  { minYears: 10, label: "10+ years", base: 1500 },
  { minYears: 5, label: "5–9 years", base: 1200 },
  { minYears: 2, label: "2–4 years", base: 800 },
  { minYears: 0, label: "0–1 years", base: 500 },
] as const;
export const CERT_BONUS = 100;
export const MAX_CERT_BONUS = 300;

export function sessionPrice(
  yearsExperience: number,
  approvedCertificates: number,
) {
  const tier =
    PRICE_TIERS.find((t) => yearsExperience >= t.minYears) ??
    PRICE_TIERS[PRICE_TIERS.length - 1];
  const bonus = Math.min(
    Math.max(0, approvedCertificates) * CERT_BONUS,
    MAX_CERT_BONUS,
  );
  return { base: tier.base, bonus, total: tier.base + bonus, tier: tier.label };
}

export { ONLINE_PRICE_FACTOR, rateFor } from "./booking-domain";
