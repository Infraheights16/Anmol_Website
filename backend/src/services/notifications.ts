// Every email the shop sends:
//
//   to the SHOP      new order, new contact enquiry
//   to the CUSTOMER  order placed (items, total, expected date),
//                    order confirmed / out for delivery / delivered / cancelled
//
// Emails are written here on the server (there is no frontend to word
// them), so the English for codes like "bulk_order" lives in this file.
// Each function returns quietly if mail is off or the address is missing.

import { EnquirySubject, OrderStatus, Slot } from "../../../shared";
import { MAIL } from "../config/env";
import type { EnquiryDoc } from "../models/Enquiry";
import type { OrderDoc } from "../models/Order";
import { enquiryRepository } from "../repositories/enquiryRepository";
import { orderRepository } from "../repositories/orderRepository";
import { escapeHtml, sendMail } from "./mailer";
import { getSettings } from "./settings";

const SUBJECT_LABEL: Record<EnquirySubject, string> = {
  [EnquirySubject.General]: "General Enquiry",
  [EnquirySubject.BulkOrder]: "Bulk / Retail Order",
  [EnquirySubject.Partnership]: "Partnership / Distribution",
  [EnquirySubject.Feedback]: "Product Feedback",
  [EnquirySubject.Other]: "Something Else",
};

// Links in customer emails. Netlify sets URL to the site's address; set
// SITE_URL to override (e.g. the custom domain).
const SITE_URL = (process.env.SITE_URL || process.env.URL || "http://localhost:5173").replace(/\/$/, "");

/** The shop's inbox: MAIL_TO if set, else the contact email in the shop settings. */
async function shopInbox(): Promise<string> {
  return MAIL.to || (await getSettings()).contact.email;
}

const rupees = (n: number) => `Rs ${n.toLocaleString("en-IN")}`;
const phoneText = (d: string) => `+91 ${d.slice(0, 5)} ${d.slice(5)}`;

/** "Tuesday, 9 December" (India). */
function dayText(d: Date | undefined): string {
  if (!d) return "";
  return d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
}

/** The same simple, brand-coloured frame around every customer email. */
function layout(title: string, body: string, phone: string): string {
  return `
  <div style="background:#fbf3df;padding:24px 0;font-family:Arial,Helvetica,sans-serif;color:#1d2a1f">
    <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden">
      <div style="background:#17351f;color:#fff;padding:18px 24px">
        <div style="font-size:20px;font-weight:bold;letter-spacing:1px">ANMOL EGG</div>
        <div style="color:#e2a72e;font-size:12px">Aashirwad Apka, Zimmedari Hamari.</div>
      </div>
      <div style="padding:24px">
        <h2 style="margin:0 0 12px;font-size:20px">${title}</h2>
        ${body}
        <p style="margin:24px 0 0;color:#5c6157;font-size:13px">
          Questions? Call or WhatsApp ${escapeHtml(phoneText(phone))}.
        </p>
      </div>
    </div>
  </div>`;
}

function itemsTable(order: OrderDoc): string {
  const rows = order.items
    .map(
      (i) => `<tr>
        <td style="padding:6px 0">${escapeHtml(i.name)} (${escapeHtml(i.packLabel)}) &times; ${i.quantity}</td>
        <td style="padding:6px 0;text-align:right">${rupees(i.lineTotal)}</td></tr>`
    )
    .join("");
  return `<table style="width:100%;border-collapse:collapse;font-size:14px">
    ${rows}
    <tr><td style="padding:6px 0;border-top:1px solid #ece5d6">Delivery</td>
        <td style="padding:6px 0;border-top:1px solid #ece5d6;text-align:right">${order.deliveryFee ? rupees(order.deliveryFee) : "FREE"}</td></tr>
    <tr><td style="padding:6px 0;font-weight:bold">Pay in cash on delivery</td>
        <td style="padding:6px 0;text-align:right;font-weight:bold">${rupees(order.total)}</td></tr>
  </table>`;
}

const button = (href: string, label: string) =>
  `<p style="margin:20px 0 0"><a href="${href}" style="background:#17351f;color:#fff;text-decoration:none;padding:10px 18px;border-radius:8px;display:inline-block">${label}</a></p>`;

// ---- To the customer ----

export async function emailCustomerOrderPlaced(order: OrderDoc): Promise<void> {
  const to = order.customer.email;
  if (!to) return;
  const { contact } = await getSettings();
  const when = dayText(order.expectedBy);
  const slot = order.slot === Slot.Express ? "Express delivery" : "Standard delivery";
  const link = `${SITE_URL}/my-orders/${order.orderNumber}`;
  const a = order.address;
  const address = [a.line1, a.landmark, `${a.city} - ${a.pincode}`].filter(Boolean).join(", ");

  await sendMail({
    to,
    subject: `Order ${order.orderNumber} placed - arriving by ${when}`,
    text:
      `Thank you, ${order.customer.name}! Your order ${order.orderNumber} is placed.\n\n` +
      order.items.map((i) => `${i.name} (${i.packLabel}) x ${i.quantity} = ${rupees(i.lineTotal)}`).join("\n") +
      `\nDelivery: ${order.deliveryFee ? rupees(order.deliveryFee) : "FREE"}\nPay in cash on delivery: ${rupees(order.total)}\n\n` +
      `${slot}, expected by ${when}.\nDelivering to: ${address}\n\nTrack it: ${link}\n`,
    html: layout(
      `Thank you, ${escapeHtml(order.customer.name)}!`,
      `<p style="margin:0 0 16px">Your order <b>${escapeHtml(order.orderNumber)}</b> is placed.
         ${escapeHtml(slot)}, expected by <b>${escapeHtml(when)}</b>.</p>
       ${itemsTable(order)}
       <p style="margin:16px 0 0;font-size:14px"><b>Delivering to:</b> ${escapeHtml(address)}</p>
       ${button(link, "Track your order")}`,
      contact.phone
    ),
  });
}

// What the customer is told for each status. "new" and "packed" send
// nothing: "new" already had its own email, and "packed" is an internal step.
const STATUS_EMAIL: Partial<Record<OrderStatus, { subject: string; line: (o: OrderDoc) => string }>> = {
  [OrderStatus.Confirmed]: {
    subject: "confirmed",
    line: (o) => `We have confirmed your order. It should reach you by <b>${escapeHtml(dayText(o.expectedBy))}</b>.`,
  },
  [OrderStatus.OutForDelivery]: {
    subject: "is out for delivery",
    line: (o) => `Your eggs are on the way and will reach you today. Please keep ${escapeHtml(rupees(o.total))} ready in cash.`,
  },
  [OrderStatus.Delivered]: {
    subject: "delivered",
    line: () => "Your order has been delivered. Enjoy your eggs, and thank you for choosing Anmol!",
  },
  [OrderStatus.Cancelled]: {
    subject: "cancelled",
    line: (o) => {
      const note = o.statusHistory[o.statusHistory.length - 1]?.note;
      return `Your order has been cancelled${note ? `: ${escapeHtml(note)}` : "."} If this is a surprise, please call us.`;
    },
  },
};

export async function emailCustomerStatusChanged(order: OrderDoc): Promise<void> {
  const to = order.customer.email;
  const template = STATUS_EMAIL[order.status];
  if (!to || !template) return;
  const { contact } = await getSettings();
  const link = `${SITE_URL}/my-orders/${order.orderNumber}`;
  const line = template.line(order);

  await sendMail({
    to,
    subject: `Order ${order.orderNumber} ${template.subject}`,
    text: `${line.replace(/<[^>]+>/g, "")}\n\nOrder ${order.orderNumber}: ${link}\n`,
    html: layout(
      `Order ${escapeHtml(order.orderNumber)} ${escapeHtml(template.subject)}`,
      `<p style="margin:0">${line}</p>${button(link, "See your order")}`,
      contact.phone
    ),
  });
}

// ---- To the shop ----

export async function notifyOwnerOfEnquiry(enquiry: EnquiryDoc): Promise<void> {
  const { name, phone, email, message } = enquiry;
  const subject = SUBJECT_LABEL[enquiry.subject] ?? enquiry.subject;

  const sent = await sendMail({
    to: await shopInbox(),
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
  const when = dayText(order.expectedBy);

  const sent = await sendMail({
    to: await shopInbox(),
    subject: `New order ${orderNumber} - Rs ${total} COD - ${customer.name}`,
    replyTo: customer.email || undefined,
    text:
      `New cash-on-delivery order ${orderNumber}\n\n` +
      `${lines.join("\n")}\n\nSubtotal: Rs ${subtotal}\nDelivery: Rs ${deliveryFee} (${slot}, promised by ${when})\n` +
      `COLLECT:  Rs ${total}\n\n${customer.name}, +91 ${customer.phone}\n${fullAddress}\n`,
    html: `
      <h2 style="margin:0 0 12px">New order ${escapeHtml(orderNumber)}</h2>
      <p>${lines.map(escapeHtml).join("<br>")}</p>
      <p>Subtotal: Rs ${subtotal}<br>Delivery (${escapeHtml(slot)}): Rs ${deliveryFee}<br>
         <b>Collect on delivery: Rs ${total}</b><br>Promised to the customer by <b>${escapeHtml(when)}</b></p>
      <p><b>${escapeHtml(customer.name)}</b>,
         <a href="tel:+91${escapeHtml(customer.phone)}">+91 ${escapeHtml(customer.phone)}</a><br>
         ${escapeHtml(fullAddress)}</p>`,
  });

  if (sent) await orderRepository.markNotified(order);
}
