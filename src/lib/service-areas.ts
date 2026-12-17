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
