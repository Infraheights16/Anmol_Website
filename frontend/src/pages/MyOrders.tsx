import { Link } from "react-router-dom";
import { ErrorCode, OrderStatus } from "@shared";
import { errorText } from "../messages/en";
import Footer from "../components/Footer";
import OrderStatusPill from "../components/OrderStatusPill";
import SignInCard from "../components/SignInCard";
import { useMyData } from "../hooks/useMyData";
import { formatDate, formatDay, inr } from "../utils/format";
import type { Order } from "../types/api";
import "../styles/MyOrders.css";

/* ---------------------------------------------------------------------
   /my-orders - the signed-in customer's orders, newest first
   (GET /api/my/orders). Older guest orders placed with the same email
   are linked by the server, so they appear here too.
   Signed out, the page shows a sign-in card and loads once signed in.
--------------------------------------------------------------------- */

// "ANMOL SIX × 2, ANMOL TWELVE × 1"
const itemSummary = (o: Order) => o.items.map((i) => `${i.name} × ${i.quantity}`).join(", ");

// The line at the bottom of a card: when it came, or when it should.
function whenLine(o: Order): string {
  if (o.status === OrderStatus.Cancelled) return "Cancelled";
  if (o.status === OrderStatus.Delivered) {
    const at = o.statusHistory.find((h) => h.status === OrderStatus.Delivered)?.at;
    return at ? `Delivered ${formatDate(at)}` : "Delivered";
  }
  return o.expectedBy ? `Expected by ${formatDay(o.expectedBy)}` : "";
}

export default function MyOrders() {
  const { customer, authLoading, data, error, pending, retry, signInMessage, clearSignInMessage } =
    useMyData<{ orders: Order[] }>("/my/orders");

  let body;
  if (authLoading || pending) {
    body = (
      <p className="mo-status" role="status">
        Loading your orders…
      </p>
    );
  } else if (!customer) {
    body = (
      <SignInCard
        title="Sign in to see your orders"
        text="Use the Google account you order with. Orders you placed earlier with the same email show up here too."
        message={signInMessage}
        onSignedIn={clearSignInMessage}
      />
    );
  } else if (error || !data) {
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
  } else if (data.orders.length === 0) {
    body = (
      <div className="mo-empty">
        <h2>No orders yet</h2>
        <p>When you place an order, you can follow it here.</p>
        <Link to="/our-products" className="mo-btn mo-btn-primary">
          See our packs
        </Link>
      </div>
    );
  } else {
    body = (
      <ul className="mo-list">
        {data.orders.map((o) => (
          <li key={o.id}>
            <Link to={`/my-orders/${o.orderNumber}`} className="mo-order">
              <span className="mo-order-top">
                <b className="mo-order-no">{o.orderNumber}</b>
                <OrderStatusPill status={o.status} />
              </span>
              <span className="mo-order-date">Placed {formatDate(o.createdAt)}</span>
              <span className="mo-order-items">{itemSummary(o)}</span>
              <span className="mo-order-bottom">
                <span>{whenLine(o)}</span>
                <strong>{inr.format(o.total)}</strong>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <main className="my-orders">
      <div className="mo-shell">
        <h1 className="mo-title">My Orders</h1>
        {customer && <p className="mo-sub">Signed in as {customer.email}</p>}
        {body}
      </div>

      <Footer />
    </main>
  );
}
