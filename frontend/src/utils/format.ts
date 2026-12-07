// Small formatters shared by the customer pages (order placed, My Orders).
// The admin panel has its own (admin/format.ts), in its separate chunk.

/** Whole rupees: "₹420". */
export const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/** "9876543210" -> "98765 43210", the way people read numbers out. */
export const formatPhone = (p = "") => p.replace(/^(\d{5})(\d{5})$/, "$1 $2");

/**
 * An order's expectedBy -> "Thursday, 10 December".
 * The server stores the DAY at 00:00 UTC, so it must be read in UTC:
 * in India's time zone it would still be the right day, but anywhere west
 * of UTC it would show the day before.
 */
export function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

/** A moment, in India's time: "7 Dec 2026". */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** A moment, in India's time: "7 Dec 2026, 4:34 PM". */
export function formatDateTime(iso: string): string {
  return new Date(iso)
    .toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
    .replace(/\b(am|pm)\b/, (m) => m.toUpperCase());
}

/**
 * "Town Hall" -> "Near Town Hall", but "Near Town Hall", "Opp. Fatehsagar"
 * or "Behind Post Office" stay as typed (no "Near Near Town Hall").
 */
export function landmarkText(landmark: string): string {
  return /^(near|opp\.?|opposite|behind|beside|next to|in front of)\b/i.test(landmark.trim())
    ? landmark.trim()
    : `Near ${landmark.trim()}`;
}
