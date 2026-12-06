// The shop's rules: delivery fees, pincodes, slots, contact details.
// One form, saved all at once (the server takes all of it or none of it),
// with the latest changes (who changed what, and when) beside it.

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useOutletContext } from "react-router-dom";
import {
  EDITABLE_SETTINGS,
  ORDER_STATUSES,
  SLOTS,
  Slot,
  deliveryFeeFor,
  isOneOf,
  type EditableSettings,
  type ServiceableArea,
  type ShopSettings,
} from "@shared";
import { api, ApiError } from "../../api/client";
import { primeSettings } from "../../hooks/useSettings";
import { SLOT_LABEL } from "../../messages/en";
import type { AdminOutletContext } from "../AdminLayout";
import { ORDER_STATUS_LABEL, formatPhone, formatWhen, rupees } from "../format";

/** One entry of the change log, latest first. */
interface Change {
  _id: string;
  at: string;
  admin: { email: string };
  changes: { field: string; from: unknown; to: unknown }[];
}

/** GET and PATCH /api/admin/settings */
interface SettingsPage {
  settings: ShopSettings;
  history: Change[];
}

// What the inputs hold: numbers as typed text, so an empty box stays "".
interface AreaRow {
  key: number; // React needs a steady key while rows are added and removed
  pincode: string;
  city: string;
}
interface SettingsForm {
  deliveryFee: string;
  expressFee: string;
  freeDeliveryAbove: string;
  maxQtyPerPack: string;
  areas: AreaRow[];
  slots: Slot[];
  phone: string;
  email: string;
}
type NumberField = "deliveryFee" | "expressFee" | "freeDeliveryAbove" | "maxQtyPerPack";

// What PATCH gets. An empty number box is sent as null, so the server
// answers with "enter a number" under that box.
type SettingsBody = Omit<EditableSettings, NumberField> & Record<NumberField, number | null>;

// Field path ("deliveryFee", "serviceableAreas.2.city") -> words to show under it.
type FieldErrors = Record<string, string>;

// Short names for the change log; the checkboxes use the longer SLOT_LABEL.
const SLOT_NAME: Record<Slot, string> = {
  [Slot.Standard]: "Standard",
  [Slot.Express]: "Express",
};

// The words the change log uses for each setting.
const FIELD_LABEL: Record<string, string> = {
  deliveryFee: "Standard delivery fee",
  expressFee: "Express delivery fee",
  freeDeliveryAbove: "Free standard delivery from",
  maxQtyPerPack: "Max packs of one kind",
  serviceableAreas: "Delivery areas",
  slots: "Delivery slots",
  paymentMethods: "Payment",
  contact: "Contact details",
  "contact.phone": "Phone",
  "contact.email": "Email",
};

// Error paths that have a place in the form. Anything else is spelled out
// in the alert at the top, so no message is ever lost.
const SHOWN_IN_FORM =
  /^(deliveryFee|expressFee|freeDeliveryAbove|maxQtyPerPack|slots|serviceableAreas(\.\d+\.(pincode|city))?|contact\.(phone|email))$/;

let nextRowKey = 1;
const newRow = (pincode = "", city = ""): AreaRow => ({ key: nextRowKey++, pincode, city });

export default function Settings() {
  const { handleError } = useOutletContext<AdminOutletContext>();
  const [data, setData] = useState<SettingsPage | null>(null);
  const [form, setForm] = useState<SettingsForm | null>(null);
  const [loadError, setLoadError] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const alertRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api
      .get<SettingsPage>("/admin/settings")
      .then((d) => {
        setData(d);
        setForm(toForm(d.settings));
      })
      .catch((err: unknown) => setLoadError(handleError(err)));
  }, [handleError]);

  if (!data || !form) {
    return (
      <div className="anm-page">
        <PageHead />
        {loadError ? <p className="anm-alert">{loadError}</p> : <p className="anm-dim">Loading…</p>}
      </div>
    );
  }

  const body = changedFields(form, data.settings);
  const dirty = Object.keys(body).length > 0;

  // Any edit: hide the old "Saved" line and the message under that box.
  function update(patch: Partial<SettingsForm>, clear: string[] = []) {
    setForm((f) => (f ? { ...f, ...patch } : f));
    setMessage("");
    if (clear.length) setErrors((e) => withoutKeys(e, (k) => clear.includes(k)));
  }

  function setArea(index: number, key: "pincode" | "city", value: string) {
    if (!form) return;
    const areas = form.areas.map((a, i) => (i === index ? { ...a, [key]: value } : a));
    update({ areas }, [`serviceableAreas.${index}.${key}`]);
  }

  // Rows move up when one is removed, so the old row messages no longer
  // line up with the rows: clear them all.
  function removeArea(index: number) {
    if (!form) return;
    update({ areas: form.areas.filter((_, i) => i !== index) });
    setErrors((e) => withoutKeys(e, (k) => k.startsWith("serviceableAreas")));
  }

  function addArea() {
    if (!form) return;
    // A new pincode is usually in the same city as the one above it.
    const last = form.areas[form.areas.length - 1];
    update({ areas: [...form.areas, newRow("", last?.city ?? "")] }, ["serviceableAreas"]);
  }

  function toggleSlot(slot: Slot, on: boolean) {
    if (!form) return;
    // Kept in the standard order, so ticking and unticking isn't a "change".
    const slots = SLOTS.filter((s) => (s === slot ? on : form.slots.includes(s)));
    update({ slots }, ["slots"]);
  }

  function undo() {
    if (!data) return;
    setForm(toForm(data.settings));
    setErrors({});
    setMessage("");
  }

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!dirty) return;
    setMessage("");
    setSaving(true);
    try {
      // Only what changed, so the change log lists only real changes.
      const d = await api.patch<SettingsPage>("/admin/settings", body);
      setData(d);
      setForm(toForm(d.settings));
      setErrors({});
      setMessage("Saved. The website shows the change within about two minutes.");
      primeSettings(d.settings);
    } catch (err: unknown) {
      const details = err instanceof ApiError ? err.details : undefined;
      if (details) {
        setErrors(details);
        // On a phone the Save button is far below the alert: bring it into view.
        setTimeout(() => alertRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 0);
      } else {
        setMessage(handleError(err));
      }
    } finally {
      setSaving(false);
    }
  }

  // Props for an input whose message (if any) shows under it.
  const errProps = (path: string) => ({
    "aria-invalid": Boolean(errors[path]),
    "aria-describedby": errors[path] ? errId(path) : undefined,
  });

  const errorCount = Object.keys(errors).length;
  const unplaced = Object.entries(errors).filter(([k]) => !SHOWN_IN_FORM.test(k));

  return (
    <div className="anm-page">
      <PageHead />

      <div className="anm-cols">
        <form className="anm-col anm-col--wide" onSubmit={save} noValidate>
          <div ref={alertRef} role="alert">
            {errorCount > 0 && (
              <div className="anm-alert">
                Nothing was saved. Please fix the {errorCount === 1 ? "item" : `${errorCount} items`} marked in red
                below.
                {unplaced.map(([k, words]) => (
                  <p key={k} className="anm-settings-alert-line">
                    {words}
                  </p>
                ))}
              </div>
            )}
          </div>

          {/* ---- Delivery charges ---- */}
          <section className="anm-card anm-section">
            <h2>Delivery charges</h2>
            <div className="anm-settings-fields">
              <NumberInput
                path="deliveryFee"
                label="Standard delivery fee (₹)"
                value={form.deliveryFee}
                error={errors.deliveryFee}
                errProps={errProps}
                onChange={(v) => update({ deliveryFee: v }, ["deliveryFee"])}
              />
              <NumberInput
                path="expressFee"
                label="Express delivery fee (₹)"
                value={form.expressFee}
                error={errors.expressFee}
                errProps={errProps}
                onChange={(v) => update({ expressFee: v }, ["expressFee"])}
              />
              <NumberInput
                path="freeDeliveryAbove"
                label="Free standard delivery from (₹)"
                value={form.freeDeliveryAbove}
                error={errors.freeDeliveryAbove}
                errProps={errProps}
                onChange={(v) => update({ freeDeliveryAbove: v }, ["freeDeliveryAbove"])}
              />
            </div>
            <p className="anm-settings-example">{feeExample(form)}</p>
          </section>

          {/* ---- Delivery areas ---- */}
          <section className="anm-card anm-section" aria-labelledby="set-areas-title">
            <h2 id="set-areas-title">Delivery areas</h2>
            <p className="anm-small">
              Orders are taken only for these pincodes. At checkout, the city is filled in from this list.
            </p>

            <div className="anm-area-row anm-area-head" aria-hidden="true">
              <span>Pincode</span>
              <span>City</span>
            </div>
            <ul className="anm-areas">
              {form.areas.map((a, i) => {
                const pinPath = `serviceableAreas.${i}.pincode`;
                const cityPath = `serviceableAreas.${i}.city`;
                return (
                  <li key={a.key}>
                    <div className="anm-area-row">
                      <div className="anm-field">
                        <label htmlFor={`set-area-${a.key}-pin`} className="anm-sr-only">
                          Pincode, row {i + 1}
                        </label>
                        <input
                          id={`set-area-${a.key}-pin`}
                          inputMode="numeric"
                          maxLength={6}
                          autoComplete="off"
                          value={a.pincode}
                          {...errProps(pinPath)}
                          onChange={(e) => setArea(i, "pincode", e.target.value)}
                        />
                      </div>
                      <div className="anm-field">
                        <label htmlFor={`set-area-${a.key}-city`} className="anm-sr-only">
                          City, row {i + 1}
                        </label>
                        <input
                          id={`set-area-${a.key}-city`}
                          autoComplete="off"
                          value={a.city}
                          {...errProps(cityPath)}
                          onChange={(e) => setArea(i, "city", e.target.value)}
                        />
                      </div>
                      <button
                        type="button"
                        className="anm-btn anm-btn--ghost anm-btn--grey"
                        aria-label={`Remove ${a.pincode || `row ${i + 1}`}`}
                        onClick={() => removeArea(i)}
                      >
                        Remove
                      </button>
                    </div>
                    <FieldError path={pinPath} error={errors[pinPath]} />
                    <FieldError path={cityPath} error={errors[cityPath]} />
                  </li>
                );
              })}
            </ul>
            {form.areas.length === 0 && <p className="anm-small">No pincodes yet. Add at least one.</p>}
            <FieldError path="serviceableAreas" error={errors.serviceableAreas} />
            <button type="button" className="anm-btn anm-btn--outline anm-settings-add" onClick={addArea}>
              + Add pincode
            </button>
          </section>

          {/* ---- Slots and payment ---- */}
          <section className="anm-card anm-section">
            <fieldset className="anm-fieldset" aria-describedby={errors.slots ? errId("slots") : undefined}>
              <legend>Delivery slots</legend>
              {SLOTS.map((s) => (
                <label key={s} className="anm-check">
                  <input
                    type="checkbox"
                    checked={form.slots.includes(s)}
                    aria-invalid={Boolean(errors.slots)}
                    onChange={(e) => toggleSlot(s, e.target.checked)}
                  />{" "}
                  {SLOT_LABEL[s]}
                </label>
              ))}
              <FieldError path="slots" error={errors.slots} />
            </fieldset>

            <fieldset className="anm-fieldset">
              <legend>Payment</legend>
              <label className="anm-check anm-check--locked">
                <input type="checkbox" checked disabled readOnly /> Cash on delivery
              </label>
              <p className="anm-small">Online payment comes later.</p>
            </fieldset>
          </section>

          {/* ---- Orders ---- */}
          <section className="anm-card anm-section">
            <h2>Orders</h2>
            <div className="anm-settings-fields">
              <NumberInput
                path="maxQtyPerPack"
                label="Max packs of one kind per order"
                value={form.maxQtyPerPack}
                error={errors.maxQtyPerPack}
                errProps={errProps}
                onChange={(v) => update({ maxQtyPerPack: v }, ["maxQtyPerPack"])}
              />
            </div>
            <p className="anm-small">Stops typing mistakes like 200 trays instead of 20.</p>
          </section>

          {/* ---- Contact ---- */}
          <section className="anm-card anm-section">
            <h2>Contact details shown on the website</h2>
            <div className="anm-settings-fields">
              <div className="anm-field">
                <label htmlFor="set-phone">Phone (10-digit mobile)</label>
                <input
                  id="set-phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="off"
                  value={form.phone}
                  {...errProps("contact.phone")}
                  onChange={(e) => update({ phone: e.target.value }, ["contact.phone"])}
                />
                <FieldError path="contact.phone" error={errors["contact.phone"]} />
              </div>
              <div className="anm-field">
                <label htmlFor="set-email">Email</label>
                <input
                  id="set-email"
                  type="email"
                  autoComplete="off"
                  value={form.email}
                  {...errProps("contact.email")}
                  onChange={(e) => update({ email: e.target.value }, ["contact.email"])}
                />
                <FieldError path="contact.email" error={errors["contact.email"]} />
              </div>
            </div>
            <p className="anm-small">Also printed on the order PDFs.</p>
          </section>

          {/* ---- Save ---- */}
          <div className="anm-card anm-settings-save">
            <div className="anm-btn-row">
              <button type="submit" className="anm-btn anm-btn--primary" disabled={saving || !dirty}>
                {saving ? "Saving…" : "Save changes"}
              </button>
              <button type="button" className="anm-btn anm-btn--ghost anm-btn--grey" disabled={saving || !dirty} onClick={undo}>
                Undo changes
              </button>
            </div>
            <p className={message.startsWith("Saved") ? "anm-saved" : "anm-field-error"} role="status">
              {message || (dirty ? "You have changes that are not saved yet." : "")}
            </p>
          </div>
        </form>

        <div className="anm-col">
          <OrderFlow flow={data.settings.orderFlow} />
          <History history={data.history} />
        </div>
      </div>
    </div>
  );
}

function PageHead() {
  return (
    <div>
      <h1 className="anm-title">Settings</h1>
      <p className="anm-sub">The shop's rules: delivery charges, where you deliver, and the contact details customers see.</p>
    </div>
  );
}

interface NumberInputProps {
  path: NumberField;
  label: string;
  value: string;
  error: string | undefined;
  errProps: (path: string) => { "aria-invalid": boolean; "aria-describedby": string | undefined };
  onChange: (value: string) => void;
}

function NumberInput({ path, label, value, error, errProps, onChange }: NumberInputProps) {
  return (
    <div className="anm-field">
      <label htmlFor={`set-${path}`}>{label}</label>
      <input
        id={`set-${path}`}
        type="number"
        inputMode="numeric"
        min="0"
        step="1"
        value={value}
        {...errProps(path)}
        onChange={(e) => onChange(e.target.value)}
      />
      <FieldError path={path} error={error} />
    </div>
  );
}

function FieldError({ path, error }: { path: string; error: string | undefined }) {
  if (!error) return null;
  return (
    <p id={errId(path)} className="anm-field-error">
      {error}
    </p>
  );
}

/** Read-only: changing the flow means changing the order screens too. */
function OrderFlow({ flow }: { flow: ShopSettings["orderFlow"] }) {
  return (
    <section className="anm-card anm-section anm-section--tight">
      <h2>Order status flow</h2>
      <ul className="anm-flow">
        {ORDER_STATUSES.map((s) => {
          const next = flow[s] ?? [];
          return (
            <li key={s}>
              <span className="anm-semibold">{ORDER_STATUS_LABEL[s]}</span>
              {next.length > 0 ? (
                <>
                  {" → "}
                  {joinWords(next.map((n) => ORDER_STATUS_LABEL[n]), "or")}
                </>
              ) : (
                <span className="anm-dim"> · last step</span>
              )}
            </li>
          );
        })}
      </ul>
      <p className="anm-small">Changing the flow affects the order screens, so ask your developer.</p>
    </section>
  );
}

function History({ history }: { history: Change[] }) {
  return (
    <section className="anm-card anm-section anm-section--tight">
      <h2>Recent changes</h2>
      {history.length === 0 ? (
        <p className="anm-muted">No changes yet</p>
      ) : (
        <ol className="anm-history">
          {history.map((h) => (
            <li key={h._id}>
              <p className="anm-history-who">
                <span className="anm-semibold">{formatWhen(h.at)}</span>
                <span className="anm-break"> · {h.admin.email}</span>
              </p>
              <ul>
                {h.changes.flatMap(changeLines).map((line, i) => (
                  <li key={i}>
                    <span className="anm-semibold">{line.label}:</span> {line.from} → {line.to}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

// ---- Helpers ----

const errId = (path: string) => `set-err-${path.replace(/\./g, "-")}`;

function withoutKeys(e: FieldErrors, drop: (key: string) => boolean): FieldErrors {
  return Object.fromEntries(Object.entries(e).filter(([k]) => !drop(k)));
}

function toForm(s: ShopSettings): SettingsForm {
  return {
    deliveryFee: String(s.deliveryFee),
    expressFee: String(s.expressFee),
    freeDeliveryAbove: String(s.freeDeliveryAbove),
    maxQtyPerPack: String(s.maxQtyPerPack),
    areas: s.serviceableAreas.map((a) => newRow(a.pincode, a.city)),
    slots: SLOTS.filter((x) => s.slots.includes(x)),
    phone: s.contact.phone,
    email: s.contact.email,
  };
}

const toNumber = (s: string): number | null => (s.trim() === "" ? null : Number(s));

function toBody(f: SettingsForm): SettingsBody {
  return {
    deliveryFee: toNumber(f.deliveryFee),
    expressFee: toNumber(f.expressFee),
    freeDeliveryAbove: toNumber(f.freeDeliveryAbove),
    maxQtyPerPack: toNumber(f.maxQtyPerPack),
    serviceableAreas: f.areas.map((a): ServiceableArea => ({ pincode: a.pincode.trim(), city: a.city.trim() })),
    slots: f.slots,
    contact: { phone: f.phone.trim(), email: f.email.trim() },
  };
}

/** The settings that differ from the saved ones. Both sides are built in the
 *  same shape and key order, so comparing their JSON is fair. */
function changedFields(form: SettingsForm, saved: ShopSettings): Partial<SettingsBody> {
  const now = toBody(form);
  const before: SettingsBody = {
    deliveryFee: saved.deliveryFee,
    expressFee: saved.expressFee,
    freeDeliveryAbove: saved.freeDeliveryAbove,
    maxQtyPerPack: saved.maxQtyPerPack,
    serviceableAreas: saved.serviceableAreas.map((a) => ({ pincode: a.pincode, city: a.city })),
    slots: SLOTS.filter((x) => saved.slots.includes(x)),
    contact: { phone: saved.contact.phone, email: saved.contact.email },
  };
  return Object.fromEntries(
    EDITABLE_SETTINGS.filter((k) => JSON.stringify(now[k]) !== JSON.stringify(before[k])).map((k) => [k, now[k]])
  ) as Partial<SettingsBody>;
}

/** "A ₹240 order pays ₹40 standard; ₹400 and above is free. Express is always ₹40." */
function feeExample(f: SettingsForm): string {
  const fee = toNumber(f.deliveryFee);
  const express = toNumber(f.expressFee);
  const free = toNumber(f.freeDeliveryAbove);
  if (fee == null || express == null || free == null || [fee, express, free].some((n) => !Number.isFinite(n) || n < 0)) {
    return "Fill in all three amounts to see an example.";
  }
  const expressText = `Express is always ${rupees(express)}.`;
  if (free === 0 || fee === 0) return `Standard delivery is always free. ${expressText}`;
  // An order a bit over half the free-delivery amount, in round tens.
  const sample = Math.min(Math.max(Math.round((free * 0.6) / 10) * 10, 1), free - 1);
  // The same function the cart and the server use, so the example can't differ from them.
  const pays = deliveryFeeFor(sample, Slot.Standard, { deliveryFee: fee, expressFee: express, freeDeliveryAbove: free });
  return `A ${rupees(sample)} order pays ${rupees(pays)} for standard delivery; ${rupees(free)} and above is free. ${expressText}`;
}

/** ["Confirmed", "Cancelled"] -> "Confirmed or Cancelled" */
function joinWords(words: string[], last: string): string {
  if (words.length <= 1) return words.join("");
  return `${words.slice(0, -1).join(", ")} ${last} ${words[words.length - 1]}`;
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

interface ChangeLine {
  label: string;
  from: string;
  to: string;
}

// Contact is stored as one setting, but the owner thinks of phone and
// email separately: show only the one that changed.
function changeLines(c: Change["changes"][number]): ChangeLine[] {
  const { from, to } = c;
  if (c.field === "contact" && isRecord(from) && isRecord(to)) {
    const parts = (["phone", "email"] as const).filter((k) => from[k] !== to[k]);
    if (parts.length > 0) return parts.map((k) => changeLine(`contact.${k}`, from[k], to[k]));
  }
  return [changeLine(c.field, from, to)];
}

const changeLine = (field: string, from: unknown, to: unknown): ChangeLine => ({
  label: FIELD_LABEL[field] ?? field,
  from: formatValue(field, from),
  to: formatValue(field, to),
});

/** A stored setting value in words: "₹40", "313001 Udaipur, 313002 Udaipur", "Standard, Express". */
function formatValue(field: string, v: unknown): string {
  if (v == null || v === "") return "—";
  switch (field) {
    case "deliveryFee":
    case "expressFee":
    case "freeDeliveryAbove":
      return typeof v === "number" ? rupees(v) : String(v);
    case "serviceableAreas":
      return Array.isArray(v)
        ? v.map((a) => (isRecord(a) ? `${String(a.pincode ?? "")} ${String(a.city ?? "")}`.trim() : String(a))).join(", ") ||
            "none"
        : String(v);
    case "slots":
      return Array.isArray(v) ? v.map((s) => (isOneOf(SLOTS, s) ? SLOT_NAME[s] : String(s))).join(", ") || "none" : String(v);
    case "contact.phone":
      return typeof v === "string" ? `+91 ${formatPhone(v)}` : String(v);
    case "contact":
      return isRecord(v) ? [v.phone && `+91 ${formatPhone(String(v.phone))}`, v.email].filter(Boolean).join(", ") : String(v);
    default:
      return isRecord(v) || Array.isArray(v) ? JSON.stringify(v) : String(v);
  }
}
