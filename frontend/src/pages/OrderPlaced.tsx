import { Link, useLocation, useParams } from "react-router-dom";
import { useState } from "react";
import Footer from "../components/Footer";
import { downloadOrderPdf } from "../utils/orderPdf";
import { useContact } from "../hooks/useSettings";
import { SLOT_SUMMARY } from "../messages/en";
import { formatDay, landmarkText } from "../utils/format";
import type { Order } from "../types/api";
import "../styles/OrderPlaced.css";

/* ---------------------------------------------------------------------
   /order-placed/ANM-1001 - shown right after a successful order.

   The order details arrive from Checkout through router state, i.e. the
   SERVER's answer (its prices and totals). Router state is lost on a page
   refresh, so without it we still show the order number and how to reach
   us - never a blank page.
--------------------------------------------------------------------- */

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

// "9876543210" -> "98765 43210", the way people read numbers out
const formatPhone = (p = "") => p.replace(/^(\d{5})(\d{5})$/, "$1 $2");

const IconCheck = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="op-check">
    <circle cx="12" cy="12" r="10" />
    <path d="m7.5 12.3 3 3 6-6.3" />
  </svg>
);

function OrderPlaced() {
  const { orderNumber } = useParams();
  // Router state is untyped: Checkout puts { order } there.
  const order = (useLocation().state as { order?: Order } | null)?.order;
  const firstName = order?.customer?.name?.split(" ")[0];
  const [saving, setSaving] = useState(false);
  const contact = useContact();

  async function download() {
    if (!order) return;
    setSaving(true);
    try {
      await downloadOrderPdf(order, { phone: contact.phone });
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="order-placed">
      <section className="op-card" aria-labelledby="op-title">
        <IconCheck />

        <h1 id="op-title">
          {firstName ? `Thank you, ${firstName}!` : "Thank you!"}
          <span>Your order is placed.</span>
        </h1>

        <p className="op-number">
          Order number <strong>{orderNumber}</strong>
        </p>

        {order ? (
          <>
            <ul className="op-lines">
              {order.items.map((i) => (
                <li key={i.slug}>
                  <span>
                    {i.name} <em>({i.packLabel})</em> &times; {i.quantity}
                  </span>
                  <span>{inr.format(i.lineTotal)}</span>
                </li>
              ))}
            </ul>

            <dl className="op-totals">
              <div>
                <dt>Subtotal</dt>
                <dd>{inr.format(order.subtotal)}</dd>
              </div>
              <div>
                <dt>Delivery</dt>
                <dd>{order.deliveryFee === 0 ? "FREE" : inr.format(order.deliveryFee)}</dd>
              </div>
              <div className="op-grand">
                <dt>Pay on delivery (cash)</dt>
                <dd>{inr.format(order.total)}</dd>
              </div>
            </dl>

            <div className="op-info">
              <div>
                <h2>Delivering to</h2>
                <address>
                  {order.customer.name}, +91 {formatPhone(order.customer.phone)}
                  <br />
                  {order.address.line1}
                  {order.address.landmark && (
                    <>
                      <br />
                      {landmarkText(order.address.landmark)}
                    </>
                  )}
                  <br />
                  {order.address.city} &ndash; {order.address.pincode}
                </address>
              </div>
              <div>
                <h2>When</h2>
                <p>{SLOT_SUMMARY[order.slot] || order.slot}</p>
                {order.expectedBy && (
                  <p className="op-expected">
                    Expected by <strong>{formatDay(order.expectedBy)}</strong>
                  </p>
                )}
              </div>
            </div>

            <p className="op-next">
              We&rsquo;ll call you on <strong>+91 {formatPhone(order.customer.phone)}</strong> to
              confirm. Please keep {inr.format(order.total)} ready in cash.
            </p>
          </>
        ) : (
          <p className="op-next">
            Keep this number handy. To check on your order, call or WhatsApp us
            and quote it.
          </p>
        )}

        <div className="op-actions">
          {order && (
            <button type="button" className="op-btn" onClick={download} disabled={saving}>
              {saving ? "Preparing PDF…" : "Download PDF"}
            </button>
          )}
          {/* My Orders asks them to sign in if needed, so this works after a refresh too. */}
          <Link to={`/my-orders/${orderNumber}`} className="op-btn op-btn-primary">
            Track in My Orders
          </Link>
          <Link to="/our-products" className="op-btn">
            Continue shopping
          </Link>
          <a href={contact.phoneHref} className="op-btn">
            Call {contact.phone}
          </a>
        </div>
      </section>

      <Footer />
    </main>
  );
}

export default OrderPlaced;
