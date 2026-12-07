import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Slot, deliveryFeeFor } from "@shared";
import { useCart } from "../context/CartContext";
import { useSettings } from "../hooks/useSettings";
import Footer from "../components/Footer";
import promoImage from "../assets/EggPic.webp";
import "../styles/Cart.css";

/* ---------------------------------------------------------------------
   ⚠️ PLACEHOLDER BUSINESS RULES
   Delivery fee and the free-delivery threshold come from the settings
   (GET /api/settings, owner-editable in the admin panel). Their defaults
   are invented and on the list of details still due from the shop (delivery charge
   rules + minimum order value). The cart always previews Standard.
--------------------------------------------------------------------- */
/* The prototype labels every line "ANMOL White Eggs" and puts the pack
   size underneath - one product, three variants. */
const PRODUCT_TITLE = "ANMOL White Eggs";


const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
});

/* ------------------------------ icons ------------------------------ */

const Leaf = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M21 3C13 3 5 6 5 13c0 4 3 7 7 7 7 0 9-8 9-17Z" fill="currentColor" stroke="none" />
    <path d="M4 21c3-5 7-9 13-12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

const IconSunrise = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 4.5V2M5 8 3.4 6.4M19 8l1.6-1.6M2.5 14h19M5.5 18h13" />
    <path d="M7.5 14a4.5 4.5 0 0 1 9 0" />
  </svg>
);

const IconSprout = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 21v-7" />
    <path d="M12 14c0-3.3 2.7-6 6-6 0 3.3-2.7 6-6 6Z" />
    <path d="M12 14c0-2.8-2.2-5-5-5 0 2.8 2.2 5 5 5Z" />
  </svg>
);

const IconShield = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2.8 4.5 6v6c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6Z" />
    <path d="m8.8 12 2.3 2.3 4.4-4.6" />
  </svg>
);

const IconTruck = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M2 17V6h12v11" />
    <path d="M14 10h4l3.5 4v3H14" />
    <circle cx="7" cy="18" r="2" />
    <circle cx="17.5" cy="18" r="2" />
  </svg>
);

const IconEgg = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2.8c3.6 0 6.5 5.6 6.5 10a6.5 6.5 0 0 1-13 0c0-4.4 2.9-10 6.5-10Z" />
  </svg>
);

const IconHeart = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 20.5S4 15.8 4 10.3A4.3 4.3 0 0 1 12 8a4.3 4.3 0 0 1 8 2.3c0 5.5-8 10.2-8 10.2Z" />
  </svg>
);

const IconTrash = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 7h16M9.5 7V5.2c0-.7.5-1.2 1.2-1.2h2.6c.7 0 1.2.5 1.2 1.2V7" />
    <path d="M6.5 7 7.6 20a1.5 1.5 0 0 0 1.5 1.4h5.8A1.5 1.5 0 0 0 16.4 20L17.5 7" />
    <path d="M10.5 11v6.5M13.5 11v6.5" />
  </svg>
);

const IconRefresh = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20 11a8 8 0 1 0-.6 4" />
    <path d="M20 4.5V11h-6.5" />
  </svg>
);

const IconTag = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M11.6 3H21v9.4L12.4 21 3 11.6 11.6 3Z" />
    <circle cx="16.5" cy="7.5" r="1.4" />
  </svg>
);

/* ---------------------------- static copy --------------------------- */

const TRUST = [
  { icon: <IconSunrise />, title: "Farm Fresh", body: "Always fresh, never compromised." },
  { icon: <IconSprout />, title: "Naturally Nutritious", body: "Packed with protein and goodness." },
  { icon: <IconShield />, title: "Hygienically Packed", body: "Packed with care to ensure maximum hygiene." },
  { icon: <IconTruck />, title: "Delivered with Care", body: "Fast, safe and reliable delivery to your doorstep." },
];

const BENEFITS = [
  { icon: <IconSunrise />, title: "100% Farm Fresh", body: "Laid by healthy hens on trusted farms." },
  { icon: <IconEgg />, title: "High in Protein", body: "A natural source of high quality protein." },
  { icon: <IconSprout />, title: "Naturally Nutritious", body: "Essential nutrients for a healthy you." },
  { icon: <IconShield />, title: "Quality Checked", body: "Each egg is carefully checked for purity." },
  { icon: <IconHeart />, title: "Happy Hens, Better Eggs", body: "Ethically farmed for healthier hens." },
];

/* ==================================================================== */

function Cart() {
  const navigate = useNavigate();
  const { items, subtotal, updateQuantity, removeItem } = useCart();

  const [coupon, setCoupon] = useState("");
  const [notice, setNotice] = useState("");

  const settings = useSettings();
  const { freeDeliveryAbove } = settings;

  const qualifiesFree = subtotal >= freeDeliveryAbove;
  const delivery = items.length === 0 ? 0 : deliveryFeeFor(subtotal, Slot.Standard, settings);
  const total = subtotal + delivery;
  const awayFromFree = Math.max(0, freeDeliveryAbove - subtotal);
  const progress = Math.min(100, (subtotal / freeDeliveryAbove) * 100);

  // The pending "hide the notice" timer, kept across renders.
  const flashTimer = useRef<number | undefined>(undefined);
  const flash = (msg: string) => {
    setNotice(msg);
    window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setNotice(""), 3500);
  };

  return (
    <main className="cart-page">
      <div className="cart-shell">

        {/* ---------------- HEADING ---------------- */}
        <header className="cart-head">
          <h1>
            YOUR CART
            <Leaf className="cart-head-leaf" />
          </h1>

          <nav className="cart-crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">&rsaquo;</span>
            <span aria-current="page">Cart</span>
          </nav>
        </header>

        {/* ---------------- TRUST STRIP ---------------- */}
        <ul className="cart-trust">
          {TRUST.map((t) => (
            <li key={t.title}>
              <span className="ct-icon">{t.icon}</span>
              <span className="ct-text">
                <strong>{t.title}</strong>
                <span>{t.body}</span>
              </span>
            </li>
          ))}
        </ul>

        {items.length === 0 ? (
          /* ---------------- EMPTY ---------------- */
          <div className="cart-empty">
            <IconEgg />
            <h2>Your cart is empty</h2>
            <p>Pick a pack and it will show up here.</p>
            <Link className="cart-empty-cta" to="/our-products">
              BROWSE PACKS &rarr;
            </Link>
          </div>
        ) : (
          <div className="cart-grid">

            {/* ============ LEFT : LINE ITEMS ============ */}
            <section className="cart-table" aria-label="Cart items">
              <div className="cart-row cart-row-head" role="row">
                <span>PRODUCT</span>
                <span>PRICE</span>
                <span>QUANTITY</span>
                <span>TOTAL</span>
                <span>ACTION</span>
              </div>

              {items.map((item) => (
                <div className="cart-row" key={item.id}>
                  <div className="ci-product">
                    <img src={item.image} alt="" />

                    <div className="ci-meta">
                      <strong>{PRODUCT_TITLE}</strong>
                      <span className="ci-pack">
                        Pack of {parseInt(item.packLabel, 10) || item.packLabel}
                      </span>
                      <span className="ci-tagline">
                        <Leaf className="ci-leaf" />
                        Fresh. Natural. Nutritious.
                      </span>
                    </div>
                  </div>

                  <div className="ci-price" data-label="Price">
                    {inr.format(item.price)}
                  </div>

                  <div className="ci-qty" data-label="Quantity">
                    <div className="qty-stepper">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.name}`}
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      >
                        &minus;
                      </button>

                      <span aria-live="polite">{item.quantity}</span>

                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.name}`}
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="ci-total" data-label="Total">
                    {inr.format(item.price * item.quantity)}
                  </div>

                  <div className="ci-action">
                    <button
                      type="button"
                      className="ci-remove"
                      aria-label={`Remove ${item.name} from cart`}
                      onClick={() => removeItem(item.id)}
                    >
                      <IconTrash />
                    </button>
                  </div>
                </div>
              ))}

              <div className="cart-tools">
                <form
                  className="coupon"
                  onSubmit={(e) => {
                    e.preventDefault();
                    /* TODO(backend): validate against the coupons table. */
                    flash("Coupon codes are not active yet.");
                  }}
                >
                  <IconTag />
                  <label htmlFor="coupon">Have a coupon code?</label>

                  <input
                    id="coupon"
                    type="text"
                    placeholder="Enter coupon code"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                  />

                  <button type="submit">APPLY</button>
                </form>

                <button
                  type="button"
                  className="cart-refresh"
                  onClick={() => flash("Cart is up to date.")}
                >
                  <IconRefresh />
                  UPDATE CART
                </button>
              </div>

              {notice && <p className="cart-notice">{notice}</p>}
            </section>

            {/* ============ RIGHT : SUMMARY ============ */}
            <aside className="cart-summary">
              <div className="cs-card">
                <h2>
                  ORDER SUMMARY
                  <Leaf className="cs-leaf" />
                </h2>

                <dl className="cs-lines">
                  <div>
                    <dt>Subtotal ({items.length} {items.length === 1 ? "item" : "items"})</dt>
                    <dd>{inr.format(subtotal)}</dd>
                  </div>

                  <div>
                    <dt>
                      Delivery
                      <span
                        className="cs-info"
                        title={`Free on orders over ${inr.format(freeDeliveryAbove)}`}
                        aria-label={`Free on orders over ${inr.format(freeDeliveryAbove)}`}
                      >
                        i
                      </span>
                    </dt>
                    <dd>{delivery === 0 ? "FREE" : inr.format(delivery)}</dd>
                  </div>
                </dl>

                <div className="cs-total">
                  <span>TOTAL</span>
                  <strong>{inr.format(total)}</strong>
                </div>

                <div className={qualifiesFree ? "cs-free cs-free-hit" : "cs-free"}>
                  <IconTruck />

                  <p>
                    {qualifiesFree ? (
                      <>
                        <span>YOU HAVE UNLOCKED</span>
                        <strong>FREE DELIVERY!</strong>
                      </>
                    ) : (
                      <>
                        <span>YOU ARE {inr.format(awayFromFree)} AWAY FROM</span>
                        <strong>FREE DELIVERY!</strong>
                      </>
                    )}
                  </p>

                  <div
                    className="cs-bar"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(progress)}
                  >
                    <span style={{ width: `${progress}%` }} />
                  </div>
                </div>

                <button
                  type="button"
                  className="cs-checkout"
                  onClick={() => {
                    /* The checkout page exists but cannot take an order yet -
                       it says so on the page. See Checkout.jsx. */
                    navigate("/checkout");
                  }}
                >
                  PROCEED TO CHECKOUT &rarr;
                </button>

                <p className="cs-secure">
                  <IconShield />
                  Secure checkout. 100% safe payments.
                </p>
              </div>

              <div className="cs-promo">
                <img src={promoImage} alt="" aria-hidden="true" />
                <p>
                  Farm fresh eggs,
                  <br />
                  delivered to your
                  <br />
                  doorstep.
                </p>
              </div>
            </aside>
          </div>
        )}

      </div>

      {/* ---------------- BENEFITS BAND (full bleed) ---------------- */}
      <div className="cart-benefits-band">
        <img className="cb-photo" src={promoImage} alt="" aria-hidden="true" />

        <ul className="cart-benefits">
          {BENEFITS.map((b) => (
            <li key={b.title}>
              <span className="cb-icon">{b.icon}</span>
              <span className="cb-text">
                <strong>{b.title}</strong>
                <span>{b.body}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <Footer variant="cream" />
    </main>
  );
}

export default Cart;
