// One order: items, customer, address, timeline, and moving it along.
// Which moves are possible comes from the server (allowedNext), so the
// rules live in one place: backend/src/services/orderFlow.js.

import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useOutletContext, useParams } from "react-router-dom";
import { api } from "../../api/client";
import { FREE_DELIVERY_ABOVE } from "../../config/shop";
import StatusPill from "../StatusPill";
import { ORDER_STATUS_LABEL, ORDER_STEPS, formatPhone, formatWhen, rupees } from "../format";

// The big button always offers the NEXT step.
const NEXT_BUTTON = {
  confirmed: "Confirm order →",
  packed: "Mark packed →",
  out_for_delivery: "Out for delivery →",
  delivered: "Mark delivered →",
};

const STEP_LABEL = { ...ORDER_STATUS_LABEL, new: "Placed by customer" };

export default function OrderDetail() {
  const { id } = useParams();
  const { state } = useLocation();
  const { handleError, refreshSummary } = useOutletContext();

  const [order, setOrder] = useState(null);
  const [allowed, setAllowed] = useState([]);
  const [loadError, setLoadError] = useState("");

  const [nextStatus, setNextStatus] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const noteRef = useRef(null);

  function show(d) {
    setOrder(d.order);
    setAllowed(d.allowedNext);
    setNextStatus(d.allowedNext[0] || "");
  }

  useEffect(() => {
    api
      .get(`/admin/orders/${id}`)
      .then(show)
      .catch((err) => setLoadError(handleError(err)));
  }, [id, handleError]);

  async function changeStatus(to, why = "") {
    setSaveError("");
    if (to === "cancelled" && !why.trim()) {
      setSaveError("Please write why the order is cancelled.");
      noteRef.current?.focus();
      return;
    }
    setSaving(true);
    try {
      const d = await api.patch(`/admin/orders/${id}/status`, { status: to, note: why });
      show(d);
      setNote("");
      refreshSummary(); // the "3 new" badge may change
    } catch (err) {
      setSaveError(handleError(err));
    } finally {
      setSaving(false);
    }
  }

  const backTo = `/admin/orders${state?.back || ""}`;

  if (loadError) {
    return (
      <div className="ad-page">
        <Link to={backTo} className="ad-back">
          ← All orders
        </Link>
        <p className="ad-alert">{loadError}</p>
      </div>
    );
  }
  if (!order) return <div className="ad-page ad-dim">Loading…</div>;

  const forward = allowed.find((s) => s !== "cancelled");
  const canCancel = allowed.includes("cancelled");
  const phone = order.customer.phone;
  const placedEntry = order.statusHistory.find((h) => h.status === "new");

  return (
    <div className="ad-page">
      <Link to={backTo} className="ad-back">
        ← All orders
      </Link>

      <div className="ad-head ad-head--center">
        <div className="ad-head-left">
          <h1 className="ad-title">{order.orderNumber}</h1>
          <StatusPill status={order.status} large />
          <span className="ad-sub">Placed {formatWhen(order.createdAt).replace(/^T/, "t").replace(/^Y/, "y")}</span>
        </div>
        <div className="ad-actions">
          {canCancel && (
            <button
              type="button"
              className="ad-btn ad-btn--danger ad-btn--tall"
              onClick={() => {
                setNextStatus("cancelled");
                setSaveError("Type a reason under “Note”, then press Save status.");
                noteRef.current?.focus();
              }}
            >
              Cancel order
            </button>
          )}
          {forward && (
            <button
              type="button"
              className="ad-btn ad-btn--primary ad-btn--tall"
              disabled={saving}
              onClick={() => changeStatus(forward)}
            >
              {NEXT_BUTTON[forward]}
            </button>
          )}
        </div>
      </div>

      <div className="ad-cols">
        <div className="ad-col ad-col--wide">
          <section className="ad-card ad-section">
            <h2>Items</h2>
            {order.items.map((item) => (
              <div className="ad-item" key={item.slug}>
                <div className="ad-item-img" aria-hidden="true">
                  {item.image && <img src={item.image} alt="" />}
                </div>
                <div className="ad-item-text">
                  <p className="ad-semibold">{item.name}</p>
                  <p className="ad-cell-sub">
                    {item.packLabel} · {rupees(item.unitPrice)} each (price when ordered)
                  </p>
                </div>
                <p className="ad-dim">× {item.quantity}</p>
                <p className="ad-item-total">{rupees(item.lineTotal)}</p>
              </div>
            ))}
            <dl className="ad-sums">
              <dt>Subtotal</dt>
              <dd>{rupees(order.subtotal)}</dd>
              <dt>
                Delivery
                {order.deliveryFee === 0
                  ? " (free)"
                  : order.slot === "express"
                    ? " (express)"
                    : ` (under ${rupees(FREE_DELIVERY_ABOVE)})`}
              </dt>
              <dd>{rupees(order.deliveryFee)}</dd>
              <dt className="ad-sums-total">Total</dt>
              <dd className="ad-sums-total">{rupees(order.total)}</dd>
            </dl>
            {order.status !== "cancelled" && (
              <p className="ad-cod">
                <b>Cash on delivery:</b> collect {rupees(order.total)} at the door.
              </p>
            )}
          </section>

          <section className="ad-card ad-section">
            <h2>Timeline</h2>
            <Timeline order={order} placedAt={placedEntry?.at || order.createdAt} />
          </section>
        </div>

        <div className="ad-col">
          <section className="ad-card ad-section">
            <h2>Customer</h2>
            <p className="ad-cust-name">{order.customer.name}</p>
            <p className="ad-cust-contact">
              +91 {formatPhone(phone)}
              {order.customer.email && (
                <>
                  <br />
                  <span className="ad-dim">{order.customer.email}</span>
                </>
              )}
            </p>
            <div className="ad-btn-row">
              <a href={`tel:+91${phone}`} className="ad-btn ad-btn--primary">
                Call
              </a>
              <a href={`https://wa.me/91${phone}`} target="_blank" rel="noreferrer" className="ad-btn ad-btn--outline">
                WhatsApp
              </a>
            </div>
          </section>

          <section className="ad-card ad-section ad-section--tight">
            <h2>Delivery address</h2>
            <address className="ad-address">
              {order.address.line1}
              {order.address.landmark && (
                <>
                  <br />
                  {order.address.landmark} (landmark)
                </>
              )}
              <br />
              {order.address.city} – {order.address.pincode}
            </address>
            <p className="ad-small">
              <b>Delivery slot:</b> {order.slot === "express" ? "Express" : "Standard"}
            </p>
          </section>

          <section className="ad-card ad-section">
            <h2>Change status</h2>
            {allowed.length === 0 ? (
              <p className="ad-small">
                This order is {ORDER_STATUS_LABEL[order.status].toLowerCase()}. Its status can't change any more.
              </p>
            ) : (
              <form
                className="ad-status-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  changeStatus(nextStatus, note);
                }}
              >
                <label htmlFor="next-status">New status</label>
                <select id="next-status" value={nextStatus} onChange={(e) => setNextStatus(e.target.value)}>
                  {allowed.map((s) => (
                    <option key={s} value={s}>
                      {ORDER_STATUS_LABEL[s]}
                    </option>
                  ))}
                </select>
                <p className="ad-small">Only moves allowed from “{ORDER_STATUS_LABEL[order.status]}” are listed.</p>
                <label htmlFor="status-note">
                  Note {nextStatus === "cancelled" ? "(reason, required)" : "(optional)"}
                </label>
                <textarea
                  id="status-note"
                  ref={noteRef}
                  rows={3}
                  maxLength={300}
                  placeholder={
                    nextStatus === "cancelled"
                      ? "e.g. Customer not reachable after 3 calls"
                      : "e.g. Called customer, will deliver by 6 PM"
                  }
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
                {saveError && (
                  <p className="ad-field-error" role="alert">
                    {saveError}
                  </p>
                )}
                <button type="submit" className="ad-btn ad-btn--primary" disabled={saving}>
                  {saving ? "Saving…" : "Save status"}
                </button>
                {canCancel && <p className="ad-small">Cancelling needs a reason.</p>}
              </form>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

// Every step of the journey: done ones show when and the note typed.
function Timeline({ order, placedAt }) {
  // Last entry per status (an order could in theory pass a status twice).
  const done = {};
  for (const h of order.statusHistory) done[h.status] = h;
  const cancelled = done.cancelled;

  const rows = ORDER_STEPS.filter((s) => !cancelled || done[s]).map((s) => ({
    status: s,
    entry: s === "new" ? { at: placedAt, note: "from the website" } : done[s],
  }));
  if (cancelled) rows.push({ status: "cancelled", entry: cancelled });

  return (
    <ol className="ad-timeline">
      {rows.map(({ status, entry }) => (
        <li key={status} className={entry ? "is-done" : ""}>
          <span className={`ad-dot${status === "cancelled" ? " ad-dot--cancel" : ""}`} aria-hidden="true" />
          {entry ? (
            <span>
              <b>{STEP_LABEL[status]}</b>
              <br />
              <span className="ad-cell-sub">
                {formatWhen(entry.at)}
                {entry.note && ` · ${entry.note}`}
              </span>
            </span>
          ) : (
            <span>{STEP_LABEL[status]}</span>
          )}
        </li>
      ))}
    </ol>
  );
}
