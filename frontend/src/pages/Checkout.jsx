import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import Footer from "../components/Footer";
import promoImage from "../assets/EggPic.png";
import "../styles/Checkout.css";

/* ---------------------------------------------------------------------
   ⚠️  ORDERING IS NOT LIVE
   There is no backend, no order store and no payment gateway. This page
   is the checkout UI only: nothing typed here is saved or transmitted,
   and the PLACE ORDER button is deliberately disabled with a notice
   pointing at the phone number instead. Do not enable it until an order
   endpoint exists - a customer who fills in an address and taps a button
   that silently does nothing believes they have placed an order.

   ⚠️  PLACEHOLDER BUSINESS RULES
   Delivery fee and the free-delivery threshold are invented and must
   match Cart.jsx. The client's mock contradicts itself here: the
   Standard Delivery card reads "Free on orders above ₹250" while the
   summary shows ₹25 away from free delivery on a ₹375 subtotal, i.e. a
   ₹400 threshold. ₹400 is used, matching Cart.jsx. Confirm with client.
--------------------------------------------------------------------- */

const PRODUCT_TITLE = "ANMOL White Eggs";

const DELIVERY_FEE = 40;
const FREE_DELIVERY_ABOVE = 400;

const ORDER_PHONE = "+91 98765 43210";
const ORDER_PHONE_HREF = "tel:+919876543210";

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

const Leaf = ({ className }) => (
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

const Ico = ({ d, extra }) => (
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

const SLOTS = [
  {
    id: "standard",
    name: "Standard Delivery",
    price: 0,
    lines: ["2 - 3 Working Days", `Free on orders above ${inrPlain.format(FREE_DELIVERY_ABOVE)}`],
  },
  {
    id: "express",
    name: "Express Delivery",
    price: DELIVERY_FEE,
    lines: ["Next Day Delivery", "Order before 2 PM"],
  },
];

const PAYMENTS = [
  { id: "upi", name: "UPI", body: "Pay using any UPI app" },
  { id: "card", name: "Cards", body: "Visa, Mastercard, Rupay" },
  { id: "netbanking", name: "Net Banking", body: "All major banks" },
  { id: "cod", name: "COD", body: "Cash on delivery" },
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
  const { items, totalItems, subtotal } = useCart();

  const [slot, setSlot] = useState("standard");
  const [payment, setPayment] = useState("upi");

  const qualifiesFree = subtotal >= FREE_DELIVERY_ABOVE;
  const delivery =
    items.length === 0 || (slot === "standard" && qualifiesFree) ? 0 : DELIVERY_FEE;
  const total = subtotal + delivery;
  const awayFromFree = Math.max(0, FREE_DELIVERY_ABOVE - subtotal);
  const progress = Math.min(100, (subtotal / FREE_DELIVERY_ABOVE) * 100);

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

        {/* Ordering is not wired up. This says so before anyone types an
            address, not after they press a button that does nothing. */}
        <p className="co-alert">
          <IconInfo />
          <span>
            <strong>Online ordering isn&rsquo;t live yet.</strong> Have a look
            around, but to place an order today please call or WhatsApp{" "}
            <a href={ORDER_PHONE_HREF}>{ORDER_PHONE}</a>.
          </span>
        </p>

        <div className="co-grid">

          {/* ================= LEFT : THE FORM ================= */}
          <div className="co-main">

            <section className="co-card">
              <h2 className="co-card-head">
                <IconTruck />
                1. DELIVERY INFORMATION
              </h2>

              <div className="co-form">
                <div className="co-row">
                  <div className="co-field">
                    <label htmlFor="co-name">Full Name*</label>
                    <span className="co-fico"><IconUser /></span>
                    <input id="co-name" type="text" placeholder="Full Name*" disabled />
                  </div>

                  <div className="co-field">
                    <label htmlFor="co-phone">Phone Number*</label>
                    <span className="co-fico"><IconPhone /></span>
                    <input id="co-phone" type="tel" placeholder="Phone Number*" disabled />
                  </div>
                </div>

                <div className="co-row">
                  <div className="co-field">
                    <label htmlFor="co-pin">Pincode*</label>
                    <span className="co-fico"><IconPin /></span>
                    <input id="co-pin" type="text" placeholder="Pincode*" disabled />
                  </div>

                  <div className="co-field">
                    <label htmlFor="co-city">City*</label>
                    <span className="co-fico"><IconPin /></span>
                    <input id="co-city" type="text" placeholder="City*" disabled />
                  </div>
                </div>

                <div className="co-field">
                  <label htmlFor="co-addr">Address*</label>
                  <span className="co-fico"><IconPin /></span>
                  <input id="co-addr" type="text" placeholder="Address*" disabled />
                </div>

                <div className="co-field">
                  <label htmlFor="co-landmark">Landmark (Optional)</label>
                  <span className="co-fico"><IconPin /></span>
                  <input id="co-landmark" type="text" placeholder="Landmark (Optional)" disabled />
                </div>

                <label className="co-check">
                  <input type="checkbox" disabled />
                  Save this address for future orders
                </label>
              </div>
            </section>

            <section className="co-card">
              <h2 className="co-card-head">
                <IconCalendar />
                2. CHOOSE DELIVERY SLOT
              </h2>

              <div className="co-choices">
                {SLOTS.map((s) => (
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
                        <em>{s.price === 0 ? "FREE" : inr.format(s.price)}</em>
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
                    className={payment === p.id ? "co-choice is-on" : "co-choice"}
                    key={p.id}
                  >
                    <input
                      type="radio"
                      name="co-pay"
                      checked={payment === p.id}
                      onChange={() => setPayment(p.id)}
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
                100% Secure Payments. Your details are safe with us.
              </p>
            </section>
          </div>

          {/* ================= RIGHT : SUMMARY ================= */}
          <aside className="co-side">

            <section className="co-card co-summary">
              <h2 className="co-card-head">
                ORDER SUMMARY
                <Leaf className="co-head-leaf" />
              </h2>

              {items.length === 0 ? (
                <p className="co-empty">
                  Your cart is empty.{" "}
                  <Link to="/our-products">Browse the packs</Link> to get started.
                </p>
              ) : (
                <>
                  <ul className="co-lines">
                    {items.map((i) => (
                      <li key={i.id}>
                        <span className="co-line-img">
                          {i.image ? <img src={i.image} alt="" aria-hidden="true" /> : null}
                        </span>

                        <span className="co-line-text">
                          <b>{PRODUCT_TITLE}</b>
                          <span>Pack of {i.packLabel ? parseInt(i.packLabel, 10) : i.quantity}</span>
                          <em>{inr.format(i.price)}</em>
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

              <button className="co-place" type="button" disabled>
                PLACE ORDER
                <IconArrow />
              </button>

              <p className="co-place-note">
                Ordering online isn&rsquo;t available yet &mdash; call{" "}
                <a href={ORDER_PHONE_HREF}>{ORDER_PHONE}</a> to order.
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
