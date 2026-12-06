// Builds an order PDF and downloads it as "ANM-1030.pdf".
//
//   downloadOrderPdf(order, { phone })                customer's copy (order details)
//   downloadOrderPdf(order, { phone, slip: true })    admin's delivery slip, with a
//                                                     "received by" signature line
//
// `phone` is the shop's number as shown ("+91 98765 43210"), printed in the
// footer. Callers take it from useContact() (the settings), since this file
// is not a component and can't use the hook itself.
//
// jsPDF is ~350 KB, so it is loaded only when someone clicks Download
// (dynamic import): normal page visits never download it.
//
// Note: PDF's built-in fonts have no "₹" glyph, so amounts print as "Rs. 290".

import { landmarkText } from "./format";
import type { jsPDF } from "jspdf";
import { ORDER_STATUS_LABEL, SLOT_LABEL } from "../messages/en";
import type { Order } from "../types/api";

type Rgb = [number, number, number];

const GREEN: Rgb = [23, 53, 31];
const GOLD: Rgb = [226, 167, 46];
const CREAM: Rgb = [251, 243, 223];
const GREY: Rgb = [92, 97, 87];

const rs = (n: number) => `Rs. ${Number(n || 0).toLocaleString("en-IN")}`;
const phone = (p = "") => `+91 ${p.replace(/^(\d{5})(\d{5})$/, "$1 $2")}`;
const when = (iso: string) =>
  new Date(iso || Date.now()).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

export async function downloadOrderPdf(
  order: Order,
  { slip = false, phone: shopPhone }: { slip?: boolean; phone: string }
) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a5" }); // 148 x 210 mm
  const W = 148;
  const M = 12; // margin
  let y = 0;

  // ---- Header band ----
  doc.setFillColor(...GREEN);
  doc.rect(0, 0, W, 28, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("ANMOL EGG", M, 13);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...GOLD);
  doc.text("Aashirwad Apka, Zimmedari Hamari.", M, 19);
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(slip ? "DELIVERY SLIP" : "ORDER DETAILS", W - M, 13, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text("Cash on delivery", W - M, 19, { align: "right" });

  // ---- Order number + date ----
  y = 40;
  doc.setTextColor(...GREEN);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text(order.orderNumber, M, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...GREY);
  doc.text(`Placed ${when(order.createdAt)}`, W - M, y - 5, { align: "right" });
  if (slip && order.status) {
    doc.text(`Status: ${ORDER_STATUS_LABEL[order.status] || order.status}`, W - M, y, { align: "right" });
  }

  // ---- Deliver to ----
  y += 10;
  doc.setDrawColor(236, 229, 214);
  doc.line(M, y - 4, W - M, y - 4);
  label(doc, "DELIVER TO", M, y + 1);
  y += 7;
  doc.setTextColor(29, 42, 31);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(order.customer.name, M, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  y += 5.5;
  doc.text(phone(order.customer.phone), M, y);

  const addr = [
    order.address.line1,
    order.address.landmark ? landmarkText(order.address.landmark) : null,
    `${order.address.city} - ${order.address.pincode}`,
  ].filter((line): line is string => Boolean(line));
  for (const line of addr) {
    for (const part of doc.splitTextToSize(line, W - 2 * M)) {
      y += 5;
      doc.text(part, M, y);
    }
  }
  y += 6.5;
  doc.setTextColor(...GREY);
  doc.setFontSize(9);
  doc.text(SLOT_LABEL[order.slot] || order.slot || "", M, y);

  // ---- Items table ----
  y += 9;
  doc.setFillColor(251, 248, 241);
  doc.rect(M, y - 4.5, W - 2 * M, 7, "F");
  label(doc, "ITEM", M + 2, y);
  label(doc, "QTY", 88, y, "right");
  label(doc, "PRICE", 110, y, "right");
  label(doc, "AMOUNT", W - M - 2, y, "right");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(29, 42, 31);
  for (const i of order.items) {
    y += 7;
    doc.text(`${i.name} (${i.packLabel})`, M + 2, y);
    doc.text(String(i.quantity), 88, y, { align: "right" });
    doc.text(rs(i.unitPrice), 110, y, { align: "right" });
    doc.text(rs(i.lineTotal), W - M - 2, y, { align: "right" });
  }
  y += 4;
  doc.line(M, y, W - M, y);

  // ---- Totals ----
  const row = (name: string, value: string, bold = false) => {
    y += 6;
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(bold ? 11 : 10);
    doc.text(name, 92, y);
    doc.text(value, W - M - 2, y, { align: "right" });
  };
  row("Subtotal", rs(order.subtotal));
  row("Delivery", order.deliveryFee === 0 ? "FREE" : rs(order.deliveryFee));
  row("Total", rs(order.total), true);

  // ---- Cash to collect / pay ----
  y += 8;
  doc.setFillColor(...CREAM);
  doc.roundedRect(M, y, W - 2 * M, 14, 2, 2, "F");
  doc.setTextColor(90, 59, 5);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(slip ? "CASH TO COLLECT" : "PAY IN CASH ON DELIVERY", M + 4, y + 9);
  doc.setFontSize(14);
  doc.text(rs(order.total), W - M - 4, y + 9.3, { align: "right" });
  y += 14;

  // ---- Slip: signature line ----
  if (slip) {
    y += 16;
    doc.setDrawColor(150, 150, 140);
    doc.line(M, y, M + 55, y);
    doc.line(W - M - 45, y, W - M, y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...GREY);
    doc.text("Received by (customer signature)", M, y + 4.5);
    doc.text("Delivered by", W - M - 45, y + 4.5);
  }

  // ---- Footer ----
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...GREY);
  doc.text(`Questions? Call or WhatsApp ${shopPhone}`, W / 2, 196, { align: "center" });
  doc.text("Thank you for choosing Anmol Eggs.", W / 2, 201, { align: "center" });

  doc.save(`${order.orderNumber}${slip ? "-slip" : ""}.pdf`);
}

function label(doc: jsPDF, text: string, x: number, y: number, align: "left" | "right" = "left") {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...GREY);
  doc.text(text, x, y, { align });
}
