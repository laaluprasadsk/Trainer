/** Areas Trainrr currently serves. Trainers pick the one nearest to them. */
export const SERVICE_AREAS = [
  "Indiranagar, Bengaluru",
  "Koramangala, Bengaluru",
  "HSR Layout, Bengaluru",
  "Whitefield, Bengaluru",
  "Jayanagar, Bengaluru",
  "JP Nagar, Bengaluru",
  "Electronic City, Bengaluru",
  "Marathahalli, Bengaluru",
  "Hebbal, Bengaluru",
  "Yelahanka, Bengaluru",
  "Malleshwaram, Bengaluru",
  "Rajajinagar, Bengaluru",
  "Yeshwanthpur, Bengaluru",
  "Peenya, Bengaluru",
  "8th Mile, Bengaluru",
  "Nelamangala, Bengaluru",
] as const;
export const isServiceArea = (v: string) =>
  (SERVICE_AREAS as readonly string[]).includes(v);

/** Rough centre of each area (lat, lng). Good enough for "about X km". */
const AREA_POINTS: Record<string, [number, number]> = {
  "Indiranagar, Bengaluru": [12.9784, 77.6408],
  "Koramangala, Bengaluru": [12.9352, 77.6245],
  "HSR Layout, Bengaluru": [12.9116, 77.6474],
  "Whitefield, Bengaluru": [12.9698, 77.75],
  "Jayanagar, Bengaluru": [12.925, 77.5938],
  "JP Nagar, Bengaluru": [12.9063, 77.5857],
  "Electronic City, Bengaluru": [12.8452, 77.6602],
  "Marathahalli, Bengaluru": [12.9591, 77.6974],
  "Hebbal, Bengaluru": [13.0358, 77.597],
  "Yelahanka, Bengaluru": [13.1007, 77.5963],
  "Malleshwaram, Bengaluru": [13.0031, 77.5643],
  "Rajajinagar, Bengaluru": [12.9915, 77.5554],
  "Yeshwanthpur, Bengaluru": [13.0285, 77.5409],
  "Peenya, Bengaluru": [13.0329, 77.5273],
  "8th Mile, Bengaluru": [13.0456, 77.5016],
  "Nelamangala, Bengaluru": [13.0976, 77.3936],
};

/**
 * Approximate road distance in km between two service areas, or null when
 * either is unknown. Straight-line distance times 1.3 for Bengaluru roads.
 */
export function areaDistanceKm(from?: string | null, to?: string | null) {
  const a = from ? AREA_POINTS[from] : undefined;
  const b = to ? AREA_POINTS[to] : undefined;
  if (!a || !b) return null;
  if (from === to) return 0;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b[0] - a[0]);
  const dLng = rad(b[1] - a[1]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
  const straight = 2 * 6371 * Math.asin(Math.sqrt(h));
  return Math.max(1, Math.round(straight * 1.3));
}
