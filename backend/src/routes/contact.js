// POST /api/contact - the website's Contact form.
//
// Order matters:  rate limit -> honeypot -> validate + SAVE -> reply -> email
// The enquiry is saved BEFORE any email is attempted, so a mail problem can
// never lose a customer's message.

const express = require("express");
const { Enquiry } = require("../models/Enquiry");
const { contactLimiter } = require("../middleware/rateLimit");
const { sendMail, escapeHtml } = require("../services/mailer");

const router = express.Router();

router.post("/", contactLimiter, async (req, res) => {
  const body = req.body || {};

  // Honeypot: the form has a hidden "website" field that humans never see
  // or fill. Spam bots fill every field. If it has a value, pretend it
  // worked (so the bot moves on) but save nothing.
  if (body.website) {
    return res.status(201).json({ message: "Thanks! We'll get back to you soon." });
  }

  // Pick ONLY the fields the public may set. Never Enquiry.create(req.body):
  // someone could send { status: "closed" } or extra junk ("mass assignment").
  const enquiry = await Enquiry.create({
    name: body.name,
    phone: body.phone,
    email: body.email,
    subject: body.subject,
    message: body.message,
  });
  // If validation fails, create() throws a ValidationError and the error
  // handler answers 400 with a message per field - no try/catch needed.

  res.status(201).json({ message: "Thanks! We'll get back to you soon." });

  // The customer already has their answer; email the owner in the
  // background. Not awaited, so a slow mail server never slows the form.
  notifyOwner(enquiry).catch((err) =>
    console.error(`[mail] Enquiry ${enquiry.id} saved, but the email failed:`, err.message)
  );
});

async function notifyOwner(enquiry) {
  const { name, phone, email, subject, message } = enquiry;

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

  if (sent) {
    enquiry.notifiedAt = new Date();
    await enquiry.save();
  }
}

module.exports = router;
