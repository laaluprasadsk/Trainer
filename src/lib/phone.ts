/** Country codes offered at signup. India first; number lengths are national digits. */
export const PHONE_COUNTRIES = [
  { code: "+91", flag: "🇮🇳", name: "India", digits: [10, 10] },
  { code: "+971", flag: "🇦🇪", name: "UAE", digits: [9, 9] },
  { code: "+1", flag: "🇺🇸", name: "USA / Canada", digits: [10, 10] },
  { code: "+44", flag: "🇬🇧", name: "United Kingdom", digits: [10, 10] },
  { code: "+61", flag: "🇦🇺", name: "Australia", digits: [9, 9] },
  { code: "+65", flag: "🇸🇬", name: "Singapore", digits: [8, 8] },
  { code: "+966", flag: "🇸🇦", name: "Saudi Arabia", digits: [9, 9] },
  { code: "+974", flag: "🇶🇦", name: "Qatar", digits: [8, 8] },
  { code: "+968", flag: "🇴🇲", name: "Oman", digits: [8, 8] },
  { code: "+965", flag: "🇰🇼", name: "Kuwait", digits: [8, 8] },
  { code: "+973", flag: "🇧🇭", name: "Bahrain", digits: [8, 8] },
  { code: "+60", flag: "🇲🇾", name: "Malaysia", digits: [9, 10] },
  { code: "+977", flag: "🇳🇵", name: "Nepal", digits: [10, 10] },
  { code: "+94", flag: "🇱🇰", name: "Sri Lanka", digits: [9, 9] },
  { code: "+880", flag: "🇧🇩", name: "Bangladesh", digits: [10, 10] },
  { code: "+49", flag: "🇩🇪", name: "Germany", digits: [10, 11] },
] as const;

/** Returns an error message, or "" when the national number fits the country. */
export function phoneProblem(countryCode: string, national: string) {
  const country = PHONE_COUNTRIES.find((c) => c.code === countryCode);
  const digits = national.replace(/\D/g, "");
  if (!country) return "Choose a country code.";
  if (countryCode === "+91" && !/^[6-9]\d{9}$/.test(digits))
    return "Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9.";
  const [min, max] = country.digits;
  if (digits.length < min || digits.length > max)
    return min === max
      ? `${country.name} numbers have ${min} digits.`
      : `${country.name} numbers have ${min} to ${max} digits.`;
  return "";
}
