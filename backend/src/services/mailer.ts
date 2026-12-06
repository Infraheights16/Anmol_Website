// Sends email through an SMTP account (Gmail by default, or Brevo etc. via
// MAIL_HOST / MAIL_PORT). If mail isn't configured, sendMail() does nothing
// and returns false - callers never have to check first.

import nodemailer from "nodemailer";
import { MAIL } from "../config/env";

// Created once and reused: it keeps the login to the mail server.
const transporter = MAIL.enabled
  ? nodemailer.createTransport({
      host: MAIL.host,
      port: MAIL.port,
      secure: MAIL.port === 465, // 465 = TLS from the start; 587 = upgrade later
      auth: { user: MAIL.user, pass: MAIL.pass },
    })
  : null;

if (!MAIL.enabled) {
  console.log("[mail] Not configured (MAIL_USER / MAIL_APP_PASSWORD empty) - emails are skipped.");
}

export interface MailMessage {
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}

/**
 * sendMail({ subject, text, html, replyTo }) -> true if sent, false if mail is off.
 * Throws if the mail server rejects it (wrong password, etc).
 */
export async function sendMail({ subject, text, html, replyTo }: MailMessage): Promise<boolean> {
  if (!transporter) return false;

  await transporter.sendMail({
    from: `"Anmol Egg Website" <${MAIL.user}>`,
    to: MAIL.to,
    replyTo, // pressing "Reply" in Gmail answers the customer directly
    subject,
    text,
    html,
  });
  return true;
}

// Customer text goes into an HTML email. Without escaping, someone could
// type <a href="evil.com">click</a> into the form and it would render as a
// real link in the owner's inbox (HTML injection).
export function escapeHtml(value: unknown): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
