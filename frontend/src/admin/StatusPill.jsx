import { ENQUIRY_STATUS_LABEL, ORDER_STATUS_LABEL } from "./format";

// Coloured status label. Colours come from admin.css (.ad-pill--new etc).
export default function StatusPill({ status, kind = "order", large = false }) {
  const label = (kind === "order" ? ORDER_STATUS_LABEL : ENQUIRY_STATUS_LABEL)[status] || status;
  return <span className={`ad-pill ad-pill--${status}${large ? " ad-pill--lg" : ""}`}>{label}</span>;
}
