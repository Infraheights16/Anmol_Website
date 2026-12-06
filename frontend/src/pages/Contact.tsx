import { useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { ENQUIRY_SUBJECTS, ErrorCode, type EnquirySubject } from "@shared";
import "../styles/Contact.css";
import Footer from "../components/Footer";
import { api, ApiError } from "../api/client";
import { ENQUIRY_SUBJECT_LABEL, errorText } from "../messages/en";
import { useContact, type ContactLinks } from "../hooks/useSettings";
import contactVisual from "../assets/ContactVisual.webp";

interface ContactForm {
  name: string;
  phone: string;
  email: string;
  subject: EnquirySubject | ""; // "" until one is chosen
  message: string;
  website: string;
}

type Field = keyof ContactForm;
type FieldErrors = Partial<Record<Field, string>>;

// "website" is the honeypot: hidden from people, filled in by spam bots.
const EMPTY: ContactForm = { name: "", phone: "", email: "", subject: "", message: "", website: "" };

// One red line under a field, linked to it for screen readers.
const FieldError = ({ id, message }: { id: string; message?: string }) =>
  message ? (
    <p className="cf-error" id={id}>
      {message}
    </p>
  ) : null;

/* ------------------------------------------------------------------ */
/*  ICONS                                                             */
/* ------------------------------------------------------------------ */

const Leaf = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M21 3C13 3 5 6 5 13c0 4 3 7 7 7 7 0 9-8 9-17Z"
      fill="currentColor"
      stroke="none"
    />
    <path
      d="M4 21c3-5 7-9 13-12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

const IconPin = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const IconPhone = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

const IconWhatsapp = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20.5 11.6A8.4 8.4 0 0 1 7.8 19.2L3.5 20.5l1.3-4.2a8.4 8.4 0 1 1 15.7-4.7Z" />
    <path d="M8.9 8.2c.3-.1.6 0 .8.3l.7 1.2c.1.2.1.5 0 .7l-.5.7c.5 1 1.3 1.8 2.3 2.3l.7-.5c.2-.1.5-.2.7 0l1.2.7c.3.2.4.5.3.8-.2.7-.9 1.2-1.7 1.2-2.7-.2-5.1-2.6-5.4-5.4 0-.8.4-1.5 1.1-1.8Z" />
  </svg>
);

const IconMail = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
    <path d="m3 7 9 6 9-6" />
  </svg>
);

const IconClock = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5.4l3.4 2" />
  </svg>
);

const IconShield = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2.8 4.5 6v6c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6Z" />
    <path d="m8.8 12 2.3 2.3 4.4-4.6" />
  </svg>
);

/* Leading glyphs for the form fields and the contact rows. They only
   show on phones - see the media block in Contact.css. */

interface FieldIconProps {
  d: string;
  circle?: ReactNode;
}

const FieldIcon = ({ d, circle }: FieldIconProps) => (
  <span className="cf-ico" aria-hidden="true">
    <svg viewBox="0 0 24 24">
      {circle}
      <path d={d} />
    </svg>
  </span>
);

const IconUser = () => (
  <FieldIcon circle={<circle cx="12" cy="8" r="3.6" />} d="M5 19.5c1.2-3.2 4-4.8 7-4.8s5.8 1.6 7 4.8" />
);

const IconPhoneField = () => (
  <FieldIcon d="M7.2 3.6h3l1.4 3.6-2 1.3a11 11 0 0 0 5 5l1.3-2 3.6 1.4v3a1.7 1.7 0 0 1-1.9 1.7A15.6 15.6 0 0 1 5.5 5.5 1.7 1.7 0 0 1 7.2 3.6Z" />
);

const IconMailField = () => (
  <FieldIcon d="M3.4 6.4h17.2v11.2H3.4zM3.4 6.9l8.6 6 8.6-6" />
);

const IconTag = () => (
  <FieldIcon d="M4.2 12.6 11.4 5.4h7.2v7.2l-7.2 7.2zM16 8.6h.01" />
);

const IconChat = () => (
  <FieldIcon d="M4 5.4h16v10.4H9.6L5.4 19.4v-3.6H4z" />
);

const ChevronRight = () => (
  <svg className="ci-chev" viewBox="0 0 24 24" aria-hidden="true">
    <path d="m9.5 6 6 6-6 6" />
  </svg>
);

const IconSend = () => (
  <svg viewBox="0 0 24 24" className="cf-send-icon" aria-hidden="true">
    <path d="M21.5 2.5 2.8 10.2c-.6.2-.6 1 0 1.2l7.3 2.5 2.5 7.3c.2.6 1 .6 1.2 0Z" />
    <path d="M21.5 2.5 10.1 13.9" />
  </svg>
);

/* Right-hand promise strip */
const PROMISES = [
  {
    title: ["100% FARM", "FRESH"],
    body: "Always fresh, never compromised.",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20 3C12 3 5.5 6.5 5.5 13.5c0 3.6 2.6 6.5 6 6.5 6.6 0 8.5-8 8.5-17Z" />
        <path d="M4 21c2.6-4.6 6.4-8.4 11.5-11" />
      </svg>
    ),
  },
  {
    title: ["QUALITY YOU", "CAN TRUST"],
    body: "Every egg, carefully checked.",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2.8 4.5 6v6c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6Z" />
        <path d="m8.8 12 2.3 2.3 4.4-4.6" />
      </svg>
    ),
  },
  {
    title: ["NATURALLY", "NUTRITIOUS"],
    body: "Packed with protein and goodness.",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 21c0-6 2.6-10.4 7.5-13" />
        <path d="M12 21c-3.6 0-6.5-2.9-6.5-6.5S8.4 8 12 8s6.5-3 6.5-3 1 4.5-1 8.5" />
      </svg>
    ),
  },
  {
    title: ["MADE FOR", "FAMILIES"],
    body: "Trusted by families across the country.",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 20.5S4 15.8 4 10.3A4.3 4.3 0 0 1 12 8a4.3 4.3 0 0 1 8 2.3c0 5.5-8 10.2-8 10.2Z" />
      </svg>
    ),
  },
  {
    title: ["SUSTAINABLY", "PRODUCED"],
    body: "Better for you, better for the planet.",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9.2" />
        <path d="M2.9 12h18.2" />
        <path d="M12 2.8a14.5 14.5 0 0 1 0 18.4 14.5 14.5 0 0 1 0-18.4Z" />
      </svg>
    ),
  },
];

// Built from the contact details in the settings (admin panel).
const details = (contact: ContactLinks) => [
  { icon: <IconPin />, label: "VISIT US", lines: ["Local Area,", "India"] },
  { icon: <IconPhone />, label: "CALL US", lines: [contact.phone], href: contact.phoneHref },
  { icon: <IconWhatsapp />, label: "WHATSAPP", lines: [contact.phone], href: contact.whatsappHref },
  { icon: <IconMail />, label: "EMAIL US", lines: [contact.email], href: contact.emailHref },
  {
    icon: <IconClock />,
    label: "BUSINESS HOURS",
    lines: ["Mon - Sat : 8:00 AM - 7:00 PM", "Sunday : 9:00 AM - 2:00 PM"],
  },
];

/* ------------------------------------------------------------------ */

function Contact() {
  const contact = useContact();
  const [form, setForm] = useState<ContactForm>(EMPTY);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({}); // { phone: "Please enter..." } from the API
  const [formError, setFormError] = useState(""); // network / rate-limit / server errors

  const update = (field: Field) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    // Clear that field's error as soon as the customer edits it.
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return; // ignore double-clicks

    setSending(true);
    setErrors({});
    setFormError("");

    try {
      await api.post<{ ok: true }>("/contact", form);
      setSent(true); // only AFTER the backend confirms it saved the message
    } catch (err: unknown) {
      if (err instanceof ApiError && err.details) setErrors(err.details); // 400: show which fields are wrong
      else setFormError(err instanceof Error ? err.message : errorText(ErrorCode.SERVER_ERROR)); // 429, offline, 500...
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="contact-page">
      <section className="contact-band">

        {/* ============ LEFT : INFO ============ */}
        <div className="contact-info">
          <h1 className="ci-title">
            CONTACT <span>US</span>
          </h1>

          <p className="ci-script-gold">
            We&apos;d love to hear from you!
            <Leaf className="ci-leaf" />
          </p>

          <div className="ci-rule" aria-hidden="true">
            <span />
          </div>

          <p className="ci-intro">
            Whether you&apos;re a customer, retailer, partner or just have a
            question &ndash; we&apos;re here for you.
          </p>

          <p className="ci-script-green">
            Aashirwad Apka, Zimmedari Hamari.
            <Leaf className="ci-leaf ci-leaf-green" />
          </p>

          <ul className="ci-details">
            {details(contact).map((d) => (
              <li key={d.label}>
                <span className="ci-badge">{d.icon}</span>

                <div className="ci-detail-text">
                  <span className="ci-label">{d.label}</span>

                  {d.href ? (
                    <a className="ci-value" href={d.href}>
                      {d.lines[0]}
                    </a>
                  ) : (
                    d.lines.map((line) => (
                      <span className="ci-value" key={line}>
                        {line}
                      </span>
                    ))
                  )}
                </div>

                {/* the mock shows a chevron on every row; only put one on
                    rows that actually lead somewhere */}
                {d.href && <ChevronRight />}
              </li>
            ))}
          </ul>
        </div>

        {/* ============ MIDDLE : FORM ============ */}
        <div className="contact-form-card">
          <div className="cf-head">
            <Leaf className="cf-head-leaf" />
            <h2>SEND US A MESSAGE</h2>
          </div>

          <p className="cf-sub">
            Fill out the form and we&apos;ll get back to you shortly.
          </p>

          {sent ? (
            <div className="cf-sent" role="status">
              <IconShield />
              <h3>Thank you!</h3>
              <p>
                Your message has been received. We&apos;ll get back to you
                shortly.
              </p>
              <button
                type="button"
                className="cf-reset"
                onClick={() => {
                  setForm(EMPTY);
                  setSent(false);
                }}
              >
                Send another message
              </button>
            </div>
          ) : (
            <form className="cf-form" onSubmit={handleSubmit} noValidate={false}>
              <div className="cf-row">
                <div className="cf-field">
                  <label htmlFor="cf-name">Full Name*</label>
                  <IconUser />
                  <input
                    id="cf-name"
                    type="text"
                    required
                    placeholder="Your Name*"
                    value={form.name}
                    onChange={update("name")}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "cf-name-error" : undefined}
                  />
                  <FieldError id="cf-name-error" message={errors.name} />
                </div>

                <div className="cf-field">
                  <label htmlFor="cf-phone">Phone Number*</label>
                  <IconPhoneField />
                  <input
                    id="cf-phone"
                    type="tel"
                    required
                    placeholder="Phone Number*"
                    value={form.phone}
                    onChange={update("phone")}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? "cf-phone-error" : undefined}
                  />
                  <FieldError id="cf-phone-error" message={errors.phone} />
                </div>
              </div>

              <div className="cf-field">
                <label htmlFor="cf-email">Email Address*</label>
                <IconMailField />
                <input
                  id="cf-email"
                  type="email"
                  required
                  placeholder="Email Address*"
                  value={form.email}
                  onChange={update("email")}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "cf-email-error" : undefined}
                />
                  <FieldError id="cf-email-error" message={errors.email} />
              </div>

              <div className="cf-field">
                <label htmlFor="cf-subject">Subject*</label>
                <IconTag />
                <select
                  id="cf-subject"
                  required
                  value={form.subject}
                  onChange={update("subject")}
                    aria-invalid={Boolean(errors.subject)}
                    aria-describedby={errors.subject ? "cf-subject-error" : undefined}
                >
                  <option value="">Select a subject</option>
                  {ENQUIRY_SUBJECTS.map((s) => (
                    <option key={s} value={s}>
                      {ENQUIRY_SUBJECT_LABEL[s]}
                    </option>
                  ))}
                </select>
                <FieldError id="cf-subject-error" message={errors.subject} />
              </div>

              <div className="cf-field">
                <label htmlFor="cf-message">Message*</label>
                <IconChat />
                <textarea
                  id="cf-message"
                  rows={5}
                  required
                  placeholder="Your Message*"
                  value={form.message}
                  onChange={update("message")}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? "cf-message-error" : undefined}
                />
                  <FieldError id="cf-message-error" message={errors.message} />
              </div>

              {/* Honeypot: off-screen, skipped by keyboard and screen readers.
                  A human never fills it; a spam bot fills everything. */}
              <input
                className="cf-honeypot"
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={form.website}
                onChange={update("website")}
              />

              {formError && (
                <p className="cf-error cf-form-error" role="alert">
                  {formError}
                </p>
              )}

              <button type="submit" className="cf-submit" disabled={sending}>
                {sending ? "SENDING..." : "SEND MESSAGE"}
                <IconSend />
              </button>
            </form>
          )}

          <p className="cf-privacy">
            <IconShield />
            Your information is safe with us. We respect your privacy.
          </p>
        </div>

        {/* ============ RIGHT : VISUAL ============ */}
        <div className="contact-visual">
          <div className="cv-photo">
            <img src={contactVisual} alt="Basket of fresh Anmol eggs - always fresh, always Anmol" />

            <div className="cv-copy">
              <h2>
                <span>ALWAYS FRESH,</span>
                <span>ALWAYS ANMOL.</span>
              </h2>

              <p className="cv-script">With care in every egg.</p>

              <span className="cv-swash" aria-hidden="true" />
            </div>

          </div>

          <ul className="cv-promises">
            {PROMISES.map((p) => (
              <li key={p.title.join(" ")}>
                <span className="cv-promise-icon">{p.icon}</span>

                <span className="cv-promise-title">
                  {p.title.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </span>

                <span className="cv-promise-body">{p.body}</span>
              </li>
            ))}
          </ul>
        </div>

      </section>

      <Footer />
    </main>
  );
}

export default Contact;
