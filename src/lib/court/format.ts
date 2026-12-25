/** Small display helpers. */

export const rupees = (amount: number): string => `₹${Math.round(amount).toLocaleString("en-IN")}`;

export const percent = (probability: number): string => `${Math.round(probability * 100)}%`;

const hearingFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

/** For example "27 Dec, 6:40 pm". */
export const hearingTime = (ms: number): string => hearingFormat.format(new Date(ms));

/** For example "48 hours" or "7 days". */
export function coolingLabel(hours: number): string {
  return hours <= 48 ? `${hours} hours` : `${Math.round(hours / 24)} days`;
}

/** For example 7 becomes "007". */
export const caseNumber = (n: number): string => String(n).padStart(3, "0");
