// Emails to the shop owner about new orders and enquiries.
//
// Emails are written on the server (there is no frontend to translate them),
// so the English words for codes like "bulk_order" live here.
// Phase 4 of the v2 plan adds customer emails (order placed, status changes).

import { EnquirySubject } from "../../../shared";
import type { EnquiryDoc } from "../models/Enquiry";
import type { OrderDoc } from "../models/Order";
import { enquiryRepository } from "../repositories/enquiryRepository";
import { orderRepository } from "../repositories/orderRepository";
import { escapeHtml, sendMail } from "./mailer";

const SUBJECT_LABEL: Record<EnquirySubject, string> = {
  [EnquirySubject.General]: "General Enquiry",
  [EnquirySubject.BulkOrder]: "Bulk / Retail Order",
  [EnquirySubject.Partnership]: "Partnership / Distribution",
  [EnquirySubject.Feedback]: "Product Feedback",
  [EnquirySubject.Other]: "Something Else",
};

export async function notifyOwnerOfEnquiry(enquiry: EnquiryDoc): Promise<void> {
  const { name, phone, email, message } = enquiry;
  const subject = SUBJECT_LABEL[enquiry.subject] ?? enquiry.subject;

  const sent = await sendMail({
    subject: `New enquiry: ${subject} - ${name}`,
    replyTo: email,
    text:
      `New message from the Anmol website\n\n` +
      `Name:    ${name}\nPhone:   +91 ${phone}\nEmail:   ${email}\nSubject: ${subject}\n\n` +
      `${message}\n`,
    html: `
      <h2 style="margin:0 0 12px">New enquiry from the website</h2>
      <p><b>Name:</b> ${escapeHtml(name)}<br>
         <b>Phone:</b> <a href="tel:+91${escapeHtml(phone)}">+91 ${escapeHtml(phone)}</a><br>
         <b>Email:</b> ${escapeHtml(email)}<br>
         <b>Subject:</b> ${escapeHtml(subject)}</p>
      <p style="white-space:pre-wrap;border-left:3px solid #e5a53b;padding-left:12px">${escapeHtml(message)}</p>
      <p style="color:#888">Reply to this email to answer ${escapeHtml(name)} directly.</p>`,
  });

  if (sent) await enquiryRepository.markNotified(enquiry);
}

export async function notifyOwnerOfOrder(order: OrderDoc): Promise<void> {
  const { orderNumber, customer, address, items, subtotal, deliveryFee, total, slot } = order;
  const lines = items.map((i) => `${i.name} (${i.packLabel}) x ${i.quantity} = Rs ${i.lineTotal}`);
  const fullAddress = [address.line1, address.landmark, `${address.city} - ${address.pincode}`]
    .filter(Boolean)
    .join(", ");

  const sent = await sendMail({
    subject: `New order ${orderNumber} - Rs ${total} COD - ${customer.name}`,
    replyTo: customer.email || undefined,
    text:
      `New cash-on-delivery order ${orderNumber}\n\n` +
      `${lines.join("\n")}\n\nSubtotal: Rs ${subtotal}\nDelivery: Rs ${deliveryFee} (${slot})\n` +
      `COLLECT:  Rs ${total}\n\n${customer.name}, +91 ${customer.phone}\n${fullAddress}\n`,
    html: `
      <h2 style="margin:0 0 12px">New order ${escapeHtml(orderNumber)}</h2>
      <p>${lines.map(escapeHtml).join("<br>")}</p>
      <p>Subtotal: Rs ${subtotal}<br>Delivery (${escapeHtml(slot)}): Rs ${deliveryFee}<br>
         <b>Collect on delivery: Rs ${total}</b></p>
      <p><b>${escapeHtml(customer.name)}</b>,
         <a href="tel:+91${escapeHtml(customer.phone)}">+91 ${escapeHtml(customer.phone)}</a><br>
         ${escapeHtml(fullAddress)}</p>`,
  });

  if (sent) await orderRepository.markNotified(order);
}
