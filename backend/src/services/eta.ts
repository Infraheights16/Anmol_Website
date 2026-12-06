// "When will it arrive?" - the date shown in the order email, on the
// confirmation page and in My Orders. Worked out once when the order is
// placed and saved on it (order.expectedBy), so it never shifts later.
//
// Rules (from the checkout page):
//   standard: 2-3 working days  -> by the 3rd working day after today
//   express:  next day, if ordered before 2 PM -> next working day
//             (after 2 PM: the working day after that)
// Working days are Monday to Saturday: no deliveries on Sunday.
// All in Indian time, whatever the server's clock zone is.

import { Slot } from "../../../shared";

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/** The date part of `d` in India, as a Date at 00:00 UTC (just a calendar day). */
function indianDay(d: Date): Date {
  const ist = new Date(d.getTime() + IST_OFFSET_MS);
  return new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()));
}

function addWorkingDays(day: Date, n: number): Date {
  const d = new Date(day);
  let left = n;
  while (left > 0) {
    d.setUTCDate(d.getUTCDate() + 1);
    if (d.getUTCDay() !== 0) left--; // 0 = Sunday
  }
  return d;
}

/** The calendar day (as YYYY-MM-DD at 00:00 UTC) the order should arrive by. */
export function expectedDelivery(placedAt: Date, slot: Slot): Date {
  const today = indianDay(placedAt);
  if (slot === Slot.Express) {
    const istHour = new Date(placedAt.getTime() + IST_OFFSET_MS).getUTCHours();
    return addWorkingDays(today, istHour < 14 ? 1 : 2);
  }
  return addWorkingDays(today, 3);
}
