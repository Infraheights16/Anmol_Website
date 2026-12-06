import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ErrorCode, OrderStatus } from "@shared";
import Footer from "../components/Footer";
import OrderStatusPill from "../components/OrderStatusPill";
import SignInCard from "../components/SignInCard";
import { useMyData } from "../hooks/useMyData";
import { useContact } from "../hooks/useSettings";
import { ORDER_STATUS_LABEL, SLOT_SUMMARY, errorText } from "../messages/en";
import { downloadOrderPdf } from "../utils/orderPdf";
import { formatDateTime, formatDay, formatPhone, inr, landmarkText } from "../utils/format";
import type { Order, StatusChange } from "../types/api";
import "../styles/MyOrders.css";

/* ---------------------------------------------------------------------
   /my-orders/ANM-1001 - one of the signed-in customer's orders
   (GET /api/my/orders/:orderNumber): where it is, what's in it, and a PDF.
   The server answers ORDER_NOT_FOUND for orders of other accounts too, so
   nobody can look up someone else's order by guessing numbers.
--------------------------------------------------------------------- */

// The normal path of an order. Cancelled can happen at any point, so it is
// added at the end only when it happened.
const STEPS: OrderStatus[] = [
  OrderStatus.New,
  OrderStatus.Confirmed,
  OrderStatus.Packed,
  OrderStatus.OutForDelivery,
  OrderStatus.Delivered,
];

const STEP_LABEL: Record<OrderStatus, string> = { ...ORDER_STATUS_LABEL, [OrderStatus.New]: "Order placed" };

function Timeline({ order }: { order: Order }) {
  // Last entry per status (an order could in theory pass a status twice).
  const done: Partial<Record<OrderStatus, StatusChange>> = {};
  for (const h of order.statusHistory) done[h.status] = h;
  // Old orders may have no "new" entry; they were placed when created.
  done[OrderStatus.New] ??= { status: OrderStatus.New, at: order.createdAt };
  const cancelled = done[OrderStatus.Cancelled];

  // A cancelled order shows only the steps it reached, then the cancel.
  const rows = STEPS.filter((s) => !cancelled || done[s]).map((s) => ({ status: s, entry: done[s] }));
  if (cancelled) rows.push({ status: OrderStatus.Cancelled, entry: cancelled });

  return (
    <ol className="mo-timeline">
      {rows.map(({ status, entry }) => (
        <li
          key={status}
          className={
            (entry ? "is-done" : "is-todo") + (status === OrderStatus.Cancelled ? " is-cancelled" : "")
          }
        >
          <span className="mo-dot" aria-hidden="true" />
          <span className="mo-step">
            <b>{STEP_LABEL[status]}</b>
            {entry ? (
              <>
                <span className="mo-step-when">{formatDateTime(entry.at)}</span>
                {entry.note && <span className="mo-step-note">{entry.note}</span>}
              </>
            ) : (
              <span className="mo-step-when">Not yet</span>
            )}
          </span>
        </li>
      ))}
    </ol>
  );
}

export default function MyOrderDetail() {
  const { orderNumber = "" } = useParams();
  const contact = useContact();
  const [saving, setSaving] = useState(false);
  const { customer, authLoading, data, error, pending, retry, signInMessage, clearSignInMessage } =
    useMyData<{ order: Order }>(`/my/orders/${encodeURIComponent(orderNumber)}`);

  const order = data?.order;

  async function download() {
    if (!order) return;
    setSaving(true);
    try {
      await downloadOrderPdf(order, { phone: contact.phone });
    } finally {
      setSaving(false);
    }
  }

  let body;
  if (authLoading || pending) {
    body = (
      <p className="mo-status" role="status">
        Loading your order…
      </p>
    );
  } else if (!customer) {
    body = (
      <>
        <h1 className="mo-title">Order {orderNumber}</h1>
        <SignInCard
          title="Sign in to see this order"
          text="Use the Google account you placed the order with."
          message={signInMessage}
          onSignedIn={clearSignInMessage}
        />
      </>
    );
  } else if (error?.code === ErrorCode.ORDER_NOT_FOUND) {
    body = (
      <div className="mo-empty">
        <h1 className="mo-title">{error.message}</h1>
        <p>
          We couldn&rsquo;t find order {orderNumber} for {customer.email}. If you placed it with another Google
          account, sign in with that one.
        </p>
        <Link to="/my-orders" className="mo-btn mo-btn-primary">
          Back to My Orders
        </Link>
      </div>
    );
  } else if (error || !order) {
    body = (
      <div className="mo-problem">
        <p className="mo-error" role="alert">
          {error?.message ?? errorText(ErrorCode.SERVER_ERROR)}
        </p>
        <button type="button" className="mo-btn" onClick={retry}>
          Try again
        </button>
      </div>
    );
  } else {
    const open = order.status !== OrderStatus.Delivered && order.status !== OrderStatus.Cancelled;

    body = (
      <>
        <header className="mo-head">
          <h1 className="mo-title">
            Order <span className="mo-title-no">{order.orderNumber}</span>
          </h1>
          <OrderStatusPill status={order.status} />
        </header>
        <p className="mo-sub">Placed {formatDateTime(order.createdAt)}</p>
        {open && order.expectedBy && (
          <p className="mo-expected">
            Expected by <strong>{formatDay(order.expectedBy)}</strong>
          </p>
        )}

        <div className="mo-grid">
          <section className="mo-card" aria-labelledby="mo-progress">
            <h2 id="mo-progress">Progress</h2>
            <Timeline order={order} />
          </section>

          <section className="mo-card" aria-labelledby="mo-items">
            <h2 id="mo-items">Items</h2>
            <ul className="mo-lines">
              {order.items.map((i) => (
                <li key={i.slug}>
                  <span>
                    {i.name} <em>({i.packLabel})</em> &times; {i.quantity}
                  </span>
                  <span>{inr.format(i.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <dl className="mo-totals">
              <div>
                <dt>Subtotal</dt>
                <dd>{inr.format(order.subtotal)}</dd>
              </div>
              <div>
                <dt>Delivery</dt>
                <dd>{order.deliveryFee === 0 ? "FREE" : inr.format(order.deliveryFee)}</dd>
              </div>
              <div className="mo-grand">
                <dt>Total (cash on delivery)</dt>
                <dd>{inr.format(order.total)}</dd>
              </div>
            </dl>
          </section>

          <section className="mo-card mo-info" aria-label="Delivery">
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
                <p>
                  Expected by <strong>{formatDay(order.expectedBy)}</strong>
                </p>
              )}
            </div>
          </section>
        </div>

        <div className="mo-actions">
          <button type="button" className="mo-btn mo-btn-primary" onClick={download} disabled={saving}>
            {saving ? "Preparing PDF…" : "Download PDF"}
          </button>
          <p className="mo-help">
            Questions? Call <a href={contact.phoneHref}>{contact.phone}</a>
          </p>
        </div>
      </>
    );
  }

  return (
    <main className="my-orders">
      <div className="mo-shell">
        <Link to="/my-orders" className="mo-back">
          &larr; My Orders
        </Link>
        {body}
      </div>

      <Footer />
    </main>
  );
}
