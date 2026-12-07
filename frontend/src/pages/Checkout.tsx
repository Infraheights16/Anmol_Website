import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ErrorCode, PAYMENT_METHODS, PaymentMethod, Slot, deliveryFeeFor, isOneOf, type PublicSettings } from "@shared";
import { useCart } from "../context/CartContext";
import { useProducts } from "../hooks/useProducts";
import { api, ApiError } from "../api/client";
import { errorText } from "../messages/en";
import type { Order, PincodeCheck } from "../types/api";
import { useContact, useSettings } from "../hooks/useSettings";
import { useAuth } from "../context/AuthContext";
import Footer from "../components/Footer";
import SignInCard from "../components/SignInCard";
import promoImage from "../assets/EggPic.webp";
import "../styles/Checkout.css";
import "../styles/CheckoutSignIn.css";

/* ---------------------------------------------------------------------
   Cash-on-delivery checkout -> POST /api/orders.

   The browser sends only WHICH packs and HOW MANY. The server looks up
   every price and the delivery fee itself, so the total shown here is a
   preview; the confirmation page shows the server's numbers.

   Delivery fees, the free-delivery threshold and which slots are offered
   come from the settings (GET /api/settings, editable in the admin panel);
   the defaults are placeholders.
   The client's mock contradicts itself ("free above 250" vs a 400
   threshold in its summary); 400 is used. Confirm with client.

   Placing an order needs a Google sign-in (the server answers
   SIGN_IN_REQUIRED otherwise). The order's email is the account's, so the
   form has no email field. Signed out, the form still works so people can
   fill it in first; the PLACE ORDER button is swapped for a sign-in card.
--------------------------------------------------------------------- */

const PRODUCT_TITLE = "ANMOL White Eggs";

// Last used address, remembered in this browser only (accounts don't store addresses).
const ADDRESS_KEY = "anmol_address_v1";

interface CheckoutForm {
  name: string;
  phone: string;
  pincode: string;
  city: string;
  line1: string;
  landmark: string;
}

type Field = keyof CheckoutForm;
type FieldErrors = Partial<Record<Field, string>>;

const EMPTY_FORM: CheckoutForm = { name: "", phone: "", pincode: "", city: "", line1: "", landmark: "" };

function loadSavedAddress(): CheckoutForm {
  try {
    const saved: Partial<CheckoutForm> = JSON.parse(localStorage.getItem(ADDRESS_KEY) || "{}");
    return { ...EMPTY_FORM, ...saved };
  } catch {
    return EMPTY_FORM;
  }
}

// API error paths -> form field names
const FIELD_FOR_PATH: Partial<Record<string, Field>> = {
  "customer.name": "name",
  "customer.phone": "phone",
  "address.pincode": "pincode",
  "address.city": "city",
  "address.line1": "line1",
  "address.landmark": "landmark",
};

const FieldError = ({ id, message }: { id: string; message?: string }) =>
  message ? (
    <p className="co-error" id={id}>
      {message}
    </p>
  ) : null;

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
});

/* whole rupees, for prose lines like "Free on orders above ₹400" */
const inrPlain = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/* ------------------------------ icons ------------------------------ */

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

interface IcoProps {
  d: string;
  extra?: ReactNode;
}

const Ico = ({ d, extra }: IcoProps) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
    {extra}
  </svg>
);

const IconTruck = () => (
  <Ico
    d="M2 17V6.5h12V17M14 9.8h4l3.6 4V17H14"
    extra={
      <>
        <circle cx="7" cy="18" r="1.9" />
        <circle cx="17.5" cy="18" r="1.9" />
      </>
    }
  />
);
const IconCalendar = () => (
  <Ico d="M4 5.6h16v14.8H4zM4 10h16M8.5 3.4v3.6M15.5 3.4v3.6" />
);
const IconCard = () => <Ico d="M2.8 5.6h18.4v12.8H2.8zM2.8 9.8h18.4M6 14.4h4" />;
const IconShield = () => (
  <Ico d="M12 2.8 4.5 6v6c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6ZM8.8 12l2.3 2.3 4.4-4.6" />
);
const IconInfo = () => (
  <Ico d="M12 21.2A9.2 9.2 0 1 0 12 2.8a9.2 9.2 0 0 0 0 18.4ZM12 11v5.4M12 7.6h.01" />
);
const IconUser = () => (
  <Ico d="M5 19.5c1.2-3.2 4-4.8 7-4.8s5.8 1.6 7 4.8" extra={<circle cx="12" cy="8" r="3.6" />} />
);
const IconPhone = () => (
  <Ico d="M7.2 3.6h3l1.4 3.6-2 1.3a11 11 0 0 0 5 5l1.3-2 3.6 1.4v3a1.7 1.7 0 0 1-1.9 1.7A15.6 15.6 0 0 1 5.5 5.5 1.7 1.7 0 0 1 7.2 3.6Z" />
);
const IconPin = () => (
  <Ico d="M12 21.5s7-6.1 7-11.1a7 7 0 1 0-14 0c0 5 7 11.1 7 11.1Z" extra={<circle cx="12" cy="10.2" r="2.7" />} />
);
const IconTag = () => <Ico d="M4.2 12.6 11.4 5.4h7.2v7.2l-7.2 7.2zM16 8.6h.01" />;
const IconRefresh = () => (
  <Ico d="M20.4 12a8.4 8.4 0 1 1-2.5-6M20.4 4.2V10h-5.8" />
);
const IconArrow = () => <Ico d="M4 12h15M13 6l6 6-6 6" />;

const IconSunrise = () => (
  <Ico d="M12 4.5V2M5 8 3.4 6.4M19 8l1.6-1.6M2.5 14h19M5.5 18h13M7.5 14a4.5 4.5 0 0 1 9 0" />
);
const IconDrop = () => <Ico d="M12 3c-3.6 4.2-5.5 7-5.5 9.5a5.5 5.5 0 0 0 11 0C17.5 10 15.6 7.2 12 3Z" />;
const IconSprout = () => (
  <Ico d="M12 21c0-6 2.6-10.4 7.5-13M12 21c-3.6 0-6.5-2.9-6.5-6.5S8.4 8 12 8s6.5-3 6.5-3 1 4.5-1 8.5" />
);
const IconHeart = () => (
  <Ico d="M12 20.5S4 15.8 4 10.3A4.3 4.3 0 0 1 12 8a4.3 4.3 0 0 1 8 2.3c0 5.5-8 10.2-8 10.2Z" />
);

/* ----------------------------- content ----------------------------- */

interface SlotChoice {
  id: Slot;
  name: string;
  price: number | null;
  lines: string[];
}

// Every slot we know how to show, in display order. Only the ones switched
// on in the settings are offered (see slotChoices in Checkout).
const slotChoices = (settings: PublicSettings): SlotChoice[] =>
  [
    {
      id: Slot.Standard,
      name: "Standard Delivery",
      price: null, // depends on the subtotal: shown as FREE or the fee
      lines: ["2 - 3 Working Days", `Free on orders above ${inrPlain.format(settings.freeDeliveryAbove)}`],
    },
    {
      id: Slot.Express,
      name: "Express Delivery",
      price: settings.expressFee,
      lines: ["Next Day Delivery", "Order before 2 PM"],
    },
  ].filter((s) => settings.slots.includes(s.id));

// v1 takes cash on delivery only; the others stay visible as "coming soon".
const PAYMENTS = [
  { id: PaymentMethod.CashOnDelivery, name: "COD", body: "Cash on delivery", available: true },
  { id: "upi", name: "UPI", body: "Coming soon", available: false },
  { id: "card", name: "Cards", body: "Coming soon", available: false },
  { id: "netbanking", name: "Net Banking", body: "Coming soon", available: false },
];

const PERKS = [
  { icon: <IconSunrise />, title: "Farm Fresh", body: "Always fresh, never compromised." },
  { icon: <IconShield />, title: "Hygienically Packed", body: "For your safety." },
  { icon: <IconTruck />, title: "On-time Delivery", body: "Fast and reliable." },
  { icon: <IconHeart />, title: "Happy Hens Better Eggs", body: "Ethically farmed." },
];

const PROMISES = [
  { icon: <IconSunrise />, title: ["100% Farm", "Fresh"], body: "Laid by healthy hens on trusted farms." },
  { icon: <IconDrop />, title: ["High in", "Protein"], body: "A natural source of high quality protein." },
  { icon: <IconSprout />, title: ["Naturally", "Nutritious"], body: "Packed with essential nutrients." },
  { icon: <IconShield />, title: ["Quality", "Checked"], body: "Each egg is carefully checked." },
  { icon: <IconHeart />, title: ["Made for", "Families"], body: "Trusted by families across the country." },
];

/* ================================================================== */

function Checkout() {
  const navigate = useNavigate();
  const { items, clearCart } = useCart();
  const { products, loading: productsLoading } = useProducts();

  const [form, setForm] = useState(loadSavedAddress);
  const [saveAddress, setSaveAddress] = useState(() => Boolean(localStorage.getItem(ADDRESS_KEY)));
  const settings = useSettings();
  const contact = useContact();
  const slots = slotChoices(settings);

  // The slot the customer picked. If it gets switched off (the settings
  // arrive after the first render), fall back to the first one on offer.
  const [chosenSlot, setSlot] = useState<Slot>(Slot.Standard);
  const slot = slots.some((s) => s.id === chosenSlot) ? chosenSlot : (slots[0]?.id ?? chosenSlot);
  const [payment, setPayment] = useState<PaymentMethod>(PaymentMethod.CashOnDelivery);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [placing, setPlacing] = useState(false);

  const { customer, loading: authLoading, forget } = useAuth();
  // Shown on the sign-in card when the server says the login ran out.
  const [signInMessage, setSignInMessage] = useState("");

  // Prefill the name from the Google account, once per account, and only
  // into an empty field (never over what the customer typed or saved).
  // Done while rendering rather than in an effect, as React recommends for
  // state that follows other state.
  const [prefilledFor, setPrefilledFor] = useState("");
  if (customer && prefilledFor !== customer.id) {
    setPrefilledFor(customer.id);
    if (!form.name.trim() && customer.name) setForm((prev) => ({ ...prev, name: customer.name }));
  }

  // Instant "do we deliver here?" check, as soon as 6 digits are typed.
  // The answer is stored WITH the pincode it was for, so a stale answer
  // (customer kept typing) is simply not shown.
  const [pinCheck, setPinCheck] = useState<PincodeCheck | null>(null);
  const pin = form.pincode.trim();

  // The city we filled in automatically last time (so we may replace it if
  // the pincode changes, but never overwrite a city the customer typed).
  const autoCity = useRef("");

  useEffect(() => {
    if (!/^\d{6}$/.test(pin)) return;
    let active = true;
    api
      .get<PincodeCheck>(`/delivery/${pin}`)
      .then((result) => {
        if (!active) return;
        setPinCheck(result);
        // We know the city for pincodes we deliver to: fill it in.
        const city = result.city;
        if (result.deliverable && city) {
          const previousAuto = autoCity.current;
          autoCity.current = city;
          setForm((prev) =>
            !prev.city.trim() || prev.city === previousAuto ? { ...prev, city } : prev
          );
          setErrors((prev) => (prev.city ? { ...prev, city: undefined } : prev));
        }
      })
      .catch(() => {}); // if the check fails, the server still checks on PLACE ORDER
    return () => {
      active = false;
    };
  }, [pin]);

  const pinResult = pinCheck && pinCheck.pincode === pin ? pinCheck : null;
  const pinBlocked = pinResult?.deliverable === false;
  // The line under the pincode. The server sends a code, not words.
  const pinMessage = !pinResult
    ? ""
    : pinResult.deliverable
      ? `We deliver to ${pinResult.pincode}${pinResult.city ? `, ${pinResult.city}` : ""}`
      : errorText(pinResult.code ?? ErrorCode.PINCODE_NOT_SERVICEABLE, pinResult.params);

  // The cart remembers the price from when the pack was added. Show TODAY'S
  // price from the API instead (the server charges today's price anyway).
  const current = new Map(products.map((p) => [p.id, p]));
  const lines = items.map((i) => {
    const p = current.get(i.id);
    return {
      ...i,
      price: p ? p.price : i.price,
      unavailable: !productsLoading && products.length > 0 && !p,
      outOfStock: Boolean(p && !p.inStock),
    };
  });
  const blocked = lines.some((l) => l.unavailable || l.outOfStock);

  const totalItems = lines.reduce((n, l) => n + l.quantity, 0);
  const subtotal = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
  const delivery = deliveryFeeFor(subtotal, slot, settings);
  const total = subtotal + delivery;
  const awayFromFree = Math.max(0, settings.freeDeliveryAbove - subtotal);
  const progress = Math.min(100, (subtotal / settings.freeDeliveryAbove) * 100);
  // What Standard costs for THIS cart: FREE above the threshold, else the fee.
  const standardFee = subtotal >= settings.freeDeliveryAbove ? 0 : settings.deliveryFee;

  const update = (field: Field) => (e: ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  // aria wiring for one field: marks it invalid and links its error text
  const a11y = (field: Field) => ({
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `co-${field}-error` : undefined,
  });

  const placeOrder = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (placing || items.length === 0) return;
    // Enter in a field submits the form even while signed out.
    if (!customer) {
      setSignInMessage(errorText(ErrorCode.SIGN_IN_REQUIRED));
      return;
    }

    setPlacing(true);
    setErrors({});
    setFormError("");

    try {
      const { order } = await api.post<{ order: Order }>("/orders", {
        customer: { name: form.name, phone: form.phone },
        address: { line1: form.line1, landmark: form.landmark, city: form.city, pincode: form.pincode },
        slot,
        paymentMethod: payment,
        // Only ids and quantities - never prices. The server prices it.
        items: items.map((i) => ({ productId: i.id, quantity: i.quantity })),
      });

      if (saveAddress) localStorage.setItem(ADDRESS_KEY, JSON.stringify(form));
      else localStorage.removeItem(ADDRESS_KEY);

      clearCart();
      navigate(`/order-placed/${order.orderNumber}`, { state: { order }, replace: true });
    } catch (err: unknown) {
      if (err instanceof ApiError && err.code === ErrorCode.SIGN_IN_REQUIRED) {
        // The login ran out (or was signed out in another tab): ask again.
        // The form keeps everything that was typed.
        forget();
        setSignInMessage(err.message);
      } else if (err instanceof ApiError && err.details) {
        const fieldErrors: FieldErrors = {};
        const other: string[] = [];
        for (const [path, message] of Object.entries(err.details)) {
          const field = FIELD_FOR_PATH[path];
          if (field) fieldErrors[field] = message;
          else other.push(message);
        }
        setErrors(fieldErrors);
        if (other.length) setFormError(other.join(" "));
      } else {
        setFormError(err instanceof Error ? err.message : errorText(ErrorCode.SERVER_ERROR)); // empty/changed cart, out of stock, rate limit, offline
      }
      setPlacing(false);
    }
  };

  return (
    <main className="checkout-page">
      <div className="co-shell">

        {/* ---------------- HEAD + STEPPER ---------------- */}

        <h1 className="co-head">
          PROCEED TO CHECKOUT
          <Leaf className="co-head-leaf" />
        </h1>

        <ol className="co-steps">
          <li className="co-step is-current">
            <span className="co-step-n">1</span>
            DELIVERY DETAILS
          </li>
          <li className="co-step-sep" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7" /></svg>
          </li>
          <li className="co-step">
            <span className="co-step-n">2</span>
            PAYMENT
          </li>
          <li className="co-step-sep" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7" /></svg>
          </li>
          <li className="co-step">
            <span className="co-step-n">3</span>
            CONFIRM ORDER
          </li>
        </ol>

        <p className="co-alert">
          <IconInfo />
          <span>
            <strong>Cash on delivery only, for now.</strong> Pay when your eggs
            arrive. Questions? Call or WhatsApp{" "}
            <a href={contact.phoneHref}>{contact.phone}</a>.
          </span>
        </p>

        <div className="co-grid">

          {/* ================= LEFT : THE FORM ================= */}
          <form id="co-form" className="co-main" onSubmit={placeOrder} noValidate={false}>

            <section className="co-card">
              <h2 className="co-card-head">
                <IconTruck />
                1. DELIVERY INFORMATION
              </h2>

              <div className="co-form">
                <div className="co-row">
                  <div className="co-field">
                    <label htmlFor="co-name">Full Name*</label>
                    <div className="co-input">
                      <span className="co-fico"><IconUser /></span>
                      <input
                        id="co-name"
                        type="text" placeholder="Full Name*" autoComplete="name" required
                        value={form.name}
                        onChange={update("name")}
                        {...a11y("name")}
                      />
                    </div>
                    <FieldError id="co-name-error" message={errors.name} />
                  </div>

                  <div className="co-field">
                    <label htmlFor="co-phone">Phone Number*</label>
                    <div className="co-input">
                      <span className="co-fico"><IconPhone /></span>
                      <input
                        id="co-phone"
                        type="tel" placeholder="Phone Number*" autoComplete="tel" required
                        value={form.phone}
                        onChange={update("phone")}
                        {...a11y("phone")}
                      />
                    </div>
                    <FieldError id="co-phone-error" message={errors.phone} />
                  </div>
                </div>

                <div className="co-row">
                  <div className="co-field">
                    <label htmlFor="co-pin">Pincode*</label>
                    <div className="co-input">
                      <span className="co-fico"><IconPin /></span>
                      <input
                        id="co-pin"
                        type="text" inputMode="numeric" maxLength={6} placeholder="Pincode*" autoComplete="postal-code" required
                        value={form.pincode}
                        onChange={update("pincode")}
                        {...a11y("pincode")}
                      />
                    </div>
                    <FieldError id="co-pincode-error" message={errors.pincode} />
                    {!errors.pincode && pinResult && (
                      <p
                        className={pinResult.deliverable ? "co-pin-ok" : "co-error"}
                        role="status"
                      >
                        {pinResult.deliverable ? "✓ " : ""}
                        {pinMessage}
                      </p>
                    )}
                  </div>

                  <div className="co-field">
                    <label htmlFor="co-city">City*</label>
                    <div className="co-input">
                      <span className="co-fico"><IconPin /></span>
                      <input
                        id="co-city"
                        type="text" placeholder="City*" autoComplete="address-level2" required
                        value={form.city}
                        onChange={update("city")}
                        {...a11y("city")}
                      />
                    </div>
                    <FieldError id="co-city-error" message={errors.city} />
                  </div>
                </div>

                <div className="co-field">
                  <label htmlFor="co-addr">Address*</label>
                  <div className="co-input">
                    <span className="co-fico"><IconPin /></span>
                    <input
                        id="co-addr"
                        type="text" placeholder="House / flat, street, area*" autoComplete="street-address" required
                        value={form.line1}
                        onChange={update("line1")}
                        {...a11y("line1")}
                      />
                  </div>
                    <FieldError id="co-line1-error" message={errors.line1} />
                </div>

                <div className="co-field">
                  <label htmlFor="co-landmark">Landmark (Optional)</label>
                  <div className="co-input">
                    <span className="co-fico"><IconPin /></span>
                    <input
                        id="co-landmark"
                        type="text" placeholder="Landmark (Optional)"
                        value={form.landmark}
                        onChange={update("landmark")}
                        {...a11y("landmark")}
                      />
                  </div>
                    <FieldError id="co-landmark-error" message={errors.landmark} />
                </div>

                <label className="co-check">
                  <input
                    type="checkbox"
                    checked={saveAddress}
                    onChange={(e) => setSaveAddress(e.target.checked)}
                  />
                  Remember this address on this device
                </label>
              </div>
            </section>

            <section className="co-card">
              <h2 className="co-card-head">
                <IconCalendar />
                2. CHOOSE DELIVERY SLOT
              </h2>

              <div className="co-choices">
                {slots.map((s) => (
                  <label
                    className={slot === s.id ? "co-choice is-on" : "co-choice"}
                    key={s.id}
                  >
                    <input
                      type="radio"
                      name="co-slot"
                      checked={slot === s.id}
                      onChange={() => setSlot(s.id)}
                    />

                    <span className="co-choice-body">
                      <span className="co-choice-top">
                        <b>{s.name}</b>
                        <em>{(s.price ?? standardFee) === 0 ? "FREE" : inr.format(s.price ?? standardFee)}</em>
                      </span>

                      {s.lines.map((l) => (
                        <span key={l}>{l}</span>
                      ))}
                    </span>
                  </label>
                ))}
              </div>

              <p className="co-note">
                <IconInfo />
                We deliver from Monday to Saturday. Orders placed on Sunday will
                be delivered on Monday.
              </p>
            </section>

            <section className="co-card">
              <h2 className="co-card-head">
                <IconCard />
                3. PAYMENT METHOD
              </h2>

              <div className="co-choices co-choices-grid">
                {PAYMENTS.map((p) => (
                  <label
                    className={
                      (payment === p.id ? "co-choice is-on" : "co-choice") +
                      (p.available ? "" : " is-disabled")
                    }
                    key={p.id}
                  >
                    <input
                      type="radio"
                      name="co-pay"
                      checked={payment === p.id}
                      disabled={!p.available}
                      onChange={() => isOneOf(PAYMENT_METHODS, p.id) && setPayment(p.id)}
                    />

                    <span className="co-choice-body">
                      <b>{p.name}</b>
                      <span>{p.body}</span>
                    </span>
                  </label>
                ))}
              </div>

              <p className="co-note">
                <IconShield />
                Pay in cash when your order arrives. Online payment is coming soon.
              </p>
            </section>
          </form>

          {/* ================= RIGHT : SUMMARY ================= */}
          <aside className="co-side">

            <section className="co-card co-summary">
              <h2 className="co-card-head">
                ORDER SUMMARY
                <Leaf className="co-head-leaf" />
              </h2>

              {lines.length === 0 ? (
                <p className="co-empty">
                  Your cart is empty.{" "}
                  <Link to="/our-products">Browse the packs</Link> to get started.
                </p>
              ) : (
                <>
                  <ul className="co-lines">
                    {lines.map((i) => (
                      <li key={i.id}>
                        <span className="co-line-img">
                          {i.image ? <img src={i.image} alt="" aria-hidden="true" /> : null}
                        </span>

                        <span className="co-line-text">
                          <b>{PRODUCT_TITLE}</b>
                          <span>Pack of {i.packLabel ? parseInt(i.packLabel, 10) : i.quantity}</span>
                          <em>{inr.format(i.price)}</em>
                          {i.unavailable && <span className="co-line-warn">No longer available. Please remove it from the cart.</span>}
                          {i.outOfStock && <span className="co-line-warn">Out of stock right now</span>}
                        </span>

                        <span className="co-line-qty">{i.quantity}</span>
                        <span className="co-line-total">
                          {inr.format(i.price * i.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <dl className="co-totals">
                    <div>
                      <dt>Subtotal ({totalItems} items)</dt>
                      <dd>{inr.format(subtotal)}</dd>
                    </div>
                    <div>
                      <dt>Delivery Charges</dt>
                      <dd>{delivery === 0 ? "FREE" : inr.format(delivery)}</dd>
                    </div>
                  </dl>

                  <p className="co-grand">
                    <span>TOTAL</span>
                    <strong>{inr.format(total)}</strong>
                  </p>

                  <div className="co-freebar">
                    <p>
                      <IconTruck />
                      {awayFromFree > 0 ? (
                        <span>
                          You are {inr.format(awayFromFree)} away from{" "}
                          <strong>FREE DELIVERY!</strong>
                        </span>
                      ) : (
                        <span>
                          You have unlocked <strong>FREE DELIVERY!</strong>
                        </span>
                      )}
                    </p>

                    <span className="co-freebar-track">
                      <span style={{ width: `${progress}%` }} />
                    </span>
                  </div>
                </>
              )}

              {formError && (
                <p className="co-error co-form-error" role="alert">
                  {formError}
                </p>
              )}

              {customer || authLoading ? (
                <>
                  {customer && (
                    <p className="co-account">
                      Ordering as <strong>{customer.email}</strong> &middot; order updates are emailed here
                    </p>
                  )}
                  <button
                    className="co-place"
                    type="submit"
                    form="co-form"
                    disabled={placing || authLoading || lines.length === 0 || blocked || pinBlocked}
                  >
                    {placing ? "PLACING ORDER..." : "PLACE ORDER"}
                    <IconArrow />
                  </button>
                </>
              ) : (
                <SignInCard
                  className="co-signin"
                  title="Sign in to place your order"
                  text="Sign in with Google to place your order and track it in My Orders. What you have filled in stays as it is."
                  message={signInMessage}
                  onSignedIn={() => setSignInMessage("")}
                />
              )}

              <p className="co-place-note">
                {lines.length > 0 && <>You&rsquo;ll pay {inr.format(total)} in cash on delivery. </>}
                Need help? Call <a href={contact.phoneHref}>{contact.phone}</a>.
              </p>
            </section>

            <section className="co-card co-perks">
              <ul>
                {PERKS.map((p) => (
                  <li key={p.title}>
                    <span className="co-perk-ico">{p.icon}</span>
                    <span>
                      <b>{p.title}</b>
                      <em>{p.body}</em>
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="co-photo">
              <img src={promoImage} alt="" aria-hidden="true" />
              <p>
                Farm fresh eggs,
                <br />
                delivered to your doorstep.
              </p>
            </section>
          </aside>
        </div>

        {/* ---------------- COUPON ---------------- */}

        <section className="co-tools">
          <span className="co-coupon-label">
            <IconTag />
            Have a coupon code?
          </span>

          <span className="co-coupon">
            <input type="text" placeholder="Enter coupon code" aria-label="Coupon code" disabled />
            <button type="button" disabled>APPLY</button>
          </span>

          <Link className="co-update" to="/cart">
            <IconRefresh />
            UPDATE CART
          </Link>
        </section>

        {/* ---------------- PROMISE STRIP ---------------- */}

        <section className="co-promises">
          <img className="co-promises-img" src={promoImage} alt="" aria-hidden="true" />

          <ul>
            {PROMISES.map((p) => (
              <li key={p.title.join(" ")}>
                <span className="co-promise-ico">{p.icon}</span>

                <b>
                  {p.title.map((l) => (
                    <span key={l}>{l}</span>
                  ))}
                </b>

                <em>{p.body}</em>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <Footer />
    </main>
  );
}

export default Checkout;
