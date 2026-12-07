import type { EnquiryStatus, OrderStatus } from "@shared";
import { ENQUIRY_STATUS_LABEL, ORDER_STATUS_LABEL } from "./format";

// An order pill takes an order status, an enquiry pill an enquiry status.
type StatusPillProps =
  | { kind?: "order"; status: OrderStatus; large?: boolean }
  | { kind: "enquiry"; status: EnquiryStatus; large?: boolean };

// Coloured status label. Colours come from admin.css (.anm-pill--new etc).
export default function StatusPill(props: StatusPillProps) {
  const { status, large = false } = props;
  const label = (props.kind === "enquiry" ? ENQUIRY_STATUS_LABEL[props.status] : ORDER_STATUS_LABEL[props.status]) || status;
  return <span className={`anm-pill anm-pill--${status}${large ? " anm-pill--lg" : ""}`}>{label}</span>;
}
