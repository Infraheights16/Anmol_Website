// POST /api/contact - the website's Contact form.
//
// Order matters:  rate limit -> honeypot -> validate + SAVE -> reply -> email
// The enquiry is saved BEFORE any email is attempted, so a mail problem can
// never lose a customer's message.

import { Router } from "express";
import { contactLimiter } from "../middleware/rateLimit";
import { enquiryRepository } from "../repositories/enquiryRepository";
import { notifyOwnerOfEnquiry } from "../services/notifications";

export const contactRoutes = Router();

contactRoutes.post("/", contactLimiter, async (req, res) => {
  const body = req.body ?? {};

  // Honeypot: the form has a hidden "website" field that humans never see
  // or fill. Spam bots fill every field. If it has a value, pretend it
  // worked (so the bot moves on) but save nothing.
  if (body.website) {
    res.status(201).json({ ok: true });
    return;
  }

  // Pick ONLY the fields the public may set. Never create(req.body):
  // someone could send { status: "closed" } or extra junk ("mass assignment").
  // If validation fails, create() throws a ValidationError and the error
  // handler answers 400 with a code per field - no try/catch needed.
  const enquiry = await enquiryRepository.create({
    name: body.name,
    phone: body.phone,
    email: body.email,
    subject: body.subject,
    message: body.message,
  });

  // No "Thanks!" sentence here: the frontend words the success message.
  res.status(201).json({ ok: true });

  // The customer already has their answer; email the owner in the
  // background. Not awaited, so a slow mail server never slows the form.
  notifyOwnerOfEnquiry(enquiry).catch((err: Error) =>
    console.error(`[mail] Enquiry ${enquiry.id} saved, but the email failed:`, err.message)
  );
});
