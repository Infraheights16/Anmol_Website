import { ENQUIRY_STATUS_LABEL, ORDER_STATUS_LABEL } from "./format";

// Coloured status label. Colours come from admin.css (.anm-pill--new etc).
export default function StatusPill({ status, kind = "order", large = false }) {
  const label = (kind === "order" ? ORDER_STATUS_LABEL : ENQUIRY_STATUS_LABEL)[status] || status;
  return <span className={`anm-pill anm-pill--${status}${large ? " anm-pill--lg" : ""}`}>{label}</span>;
}
