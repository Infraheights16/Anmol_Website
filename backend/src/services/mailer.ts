// Sends email through an SMTP account (Brevo, or Gmail for testing) set in
// MAIL_* (config/env.ts). If mail isn't configured, sendMail() does nothing
// and returns false - callers never have to check first.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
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

let previewCount = 0; // keeps preview file names unique within the same millisecond

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}

/**
 * sendMail({ to, subject, text, html, replyTo }) -> true if sent, false if
 * mail is off. Throws if the mail server rejects it (wrong key, etc).
 */
export async function sendMail({ to, subject, text, html, replyTo }: MailMessage): Promise<boolean> {
  if (!to) return false;
  if (!transporter) {
    // Local development: MAIL_PREVIEW_DIR=./mail-preview saves each email as
    // an .html file to open in a browser, instead of sending nothing.
    const dir = process.env.MAIL_PREVIEW_DIR;
    if (dir) {
      mkdirSync(dir, { recursive: true });
      const name = `${Date.now()}-${++previewCount}-${to}-${subject}`.replace(/[^\w.@-]+/g, "_").slice(0, 120);
      writeFileSync(join(dir, `${name}.html`), `<!-- To: ${to} | Subject: ${subject} -->\n${html}`);
    }
    return false;
  }
  await transporter.sendMail({ from: `"Anmol Eggs" <${MAIL.from}>`, to, replyTo, subject, text, html });
  return true;
}

/**
 * Sends, but never lets email break the request: waits at most `ms`, logs
 * a failure, and returns. On Netlify the function may be frozen as soon as
 * it answers, so emails are sent BEFORE answering (not "in the background"
 * after it, which could be cut off) - this keeps that wait short.
 */
export async function sendSafely(label: string, send: () => Promise<unknown>, ms = 5000): Promise<void> {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<"timeout">((resolve) => (timer = setTimeout(() => resolve("timeout"), ms)));
  try {
    const r = await Promise.race([send(), timeout]);
    if (r === "timeout") console.error(`[mail] ${label}: no answer from the mail server after ${ms}ms`);
  } catch (err) {
    console.error(`[mail] ${label} failed:`, err instanceof Error ? err.message : err);
  } finally {
    clearTimeout(timer);
  }
}

// Customer text goes into an HTML email. Without escaping, someone could
// type <a href="evil.com">click</a> into a form and it would render as a
// real link in the email (HTML injection).
export function escapeHtml(value: unknown): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
