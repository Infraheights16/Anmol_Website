// Display helpers shared by the admin screens.

export const ORDER_STATUS_LABEL = {
  new: "New",
  confirmed: "Confirmed",
  packed: "Packed",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const ENQUIRY_STATUS_LABEL = { new: "New", replied: "Replied", closed: "Closed" };

// The order's journey, in order (cancelled is a side exit, not a step).
export const ORDER_STEPS = ["new", "confirmed", "packed", "out_for_delivery", "delivered"];

export const rupees = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

// "9876543210" -> "98765 43210"
export const formatPhone = (p = "") => p.replace(/^(\d{5})(\d{5})$/, "$1 $2");

// "Today, 9:42 AM" / "Yesterday, 7:30 PM" / "29 Nov, 6:10 PM"
export function formatWhen(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const time = d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true }).toUpperCase();
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  const sameDay = (a, b) => a.toDateString() === b.toDateString();

  if (sameDay(d, today)) return `Today, ${time}`;
  if (sameDay(d, yesterday)) return `Yesterday, ${time}`;
  const opts = { day: "numeric", month: "short" };
  if (d.getFullYear() !== today.getFullYear()) opts.year = "numeric";
  return `${d.toLocaleDateString("en-GB", opts)}, ${time}`;
}

// "ANMOL DOZEN" -> "Dozen", "ANMOL 30" -> "Anmol 30"
export function shortPackName(name = "") {
  const rest = name.replace(/^ANMOL\s+/i, "");
  if (/^\d/.test(rest)) return `Anmol ${rest}`;
  return rest.charAt(0).toUpperCase() + rest.slice(1).toLowerCase();
}

// "BEST SELLER" -> "Best seller"
export const sentenceCase = (t = "") => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();
