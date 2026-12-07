// One order: items, customer, address, timeline, and moving it along.
// Which moves are possible comes from the server (allowedNext), so the
// rules live in one place: backend/src/services/orderFlow.js.

import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useOutletContext, useParams } from "react-router-dom";
import { ORDER_STATUSES, OrderStatus, Slot, isOneOf } from "@shared";
import { api } from "../../api/client";
import type { Order, StatusChange } from "../../types/api";
import type { AdminOutletContext } from "../AdminLayout";
import { useContact, useSettings } from "../../hooks/useSettings";
import StatusPill from "../StatusPill";
import { downloadOrderPdf } from "../../utils/orderPdf";
import { ORDER_STATUS_LABEL, ORDER_STEPS, formatPhone, formatWhen, rupees } from "../format";

// The big button always offers the NEXT step.
const NEXT_BUTTON: Partial<Record<OrderStatus, string>> = {
  confirmed: "Confirm order →",
  packed: "Mark packed →",
  out_for_delivery: "Out for delivery →",
  delivered: "Mark delivered →",
};

const STEP_LABEL: Record<OrderStatus, string> = { ...ORDER_STATUS_LABEL, [OrderStatus.New]: "Placed by customer" };

/** GET /api/admin/orders/:id and PATCH .../status both answer with this. */
interface OrderWithMoves {
  order: Order;
  allowedNext: OrderStatus[];
}

export default function OrderDetail() {
  const { id } = useParams();
  const { state } = useLocation();
  const { handleError, refreshSummary } = useOutletContext<AdminOutletContext>();
  // Today's settings: an old order may have used a different free-delivery amount.
  const { freeDeliveryAbove } = useSettings();
  const contact = useContact();

  const [order, setOrder] = useState<Order | null>(null);
  const [allowed, setAllowed] = useState<OrderStatus[]>([]);
  const [loadError, setLoadError] = useState("");

  const [nextStatus, setNextStatus] = useState<OrderStatus | "">("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const noteRef = useRef<HTMLTextAreaElement>(null);

  function show(d: OrderWithMoves) {
    setOrder(d.order);
    setAllowed(d.allowedNext);
    setNextStatus(d.allowedNext[0] || "");
  }

  useEffect(() => {
    api
      .get<OrderWithMoves>(`/admin/orders/${id}`)
      .then(show)
      .catch((err: unknown) => setLoadError(handleError(err)));
  }, [id, handleError]);

  async function changeStatus(to: OrderStatus, why = "") {
    setSaveError("");
    if (to === OrderStatus.Cancelled && !why.trim()) {
      setSaveError("Please write why the order is cancelled.");
      noteRef.current?.focus();
      return;
    }
    setSaving(true);
    try {
      const d = await api.patch<OrderWithMoves>(`/admin/orders/${id}/status`, { status: to, note: why });
      show(d);
      setNote("");
      refreshSummary(); // the "3 new" badge may change
    } catch (err: unknown) {
      setSaveError(handleError(err));
    } finally {
      setSaving(false);
    }
  }

  // Orders.tsx links here with { back: "?status=new" } in the state.
  const back = (state as { back?: string } | null)?.back;
  const backTo = `/admin/orders${back || ""}`;

  if (loadError) {
    return (
      <div className="anm-page">
        <Link to={backTo} className="anm-back">
          ← All orders
        </Link>
        <p className="anm-alert">{loadError}</p>
      </div>
    );
  }
  if (!order) return <div className="anm-page anm-dim">Loading…</div>;

  const forward = allowed.find((s) => s !== OrderStatus.Cancelled);
  const canCancel = allowed.includes(OrderStatus.Cancelled);
  const phone = order.customer.phone;
  const placedEntry = order.statusHistory.find((h) => h.status === OrderStatus.New);

  return (
    <div className="anm-page">
      <Link to={backTo} className="anm-back">
        ← All orders
      </Link>

      <div className="anm-head anm-head--center">
        <div className="anm-head-left">
          <h1 className="anm-title">{order.orderNumber}</h1>
          <StatusPill status={order.status} large />
          <span className="anm-sub">Placed {formatWhen(order.createdAt).replace(/^T/, "t").replace(/^Y/, "y")}</span>
        </div>
        <div className="anm-actions">
          {/* A one-page PDF for the delivery person: address, phone, items,
              cash to collect, and a line for the customer's signature. */}
          <button
            type="button"
            className="anm-btn anm-btn--outline anm-btn--tall"
            onClick={() => downloadOrderPdf(order, { slip: true, phone: contact.phone })}
          >
            Delivery slip (PDF)
          </button>
          {canCancel && (
            <button
              type="button"
              className="anm-btn anm-btn--danger anm-btn--tall"
              onClick={() => {
                setNextStatus(OrderStatus.Cancelled);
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
              className="anm-btn anm-btn--primary anm-btn--tall"
              disabled={saving}
              onClick={() => changeStatus(forward)}
            >
              {NEXT_BUTTON[forward]}
            </button>
          )}
        </div>
      </div>

      <div className="anm-cols">
        <div className="anm-col anm-col--wide">
          <section className="anm-card anm-section">
            <h2>Items</h2>
            {order.items.map((item) => (
              <div className="anm-item" key={item.slug}>
                <div className="anm-item-img" aria-hidden="true">
                  {item.image && <img src={item.image} alt="" />}
                </div>
                <div className="anm-item-text">
                  <p className="anm-semibold">{item.name}</p>
                  <p className="anm-cell-sub">
                    {item.packLabel} · {rupees(item.unitPrice)} each (price when ordered)
                  </p>
                </div>
                <p className="anm-dim">× {item.quantity}</p>
                <p className="anm-item-total">{rupees(item.lineTotal)}</p>
              </div>
            ))}
            <dl className="anm-sums">
              <dt>Subtotal</dt>
              <dd>{rupees(order.subtotal)}</dd>
              <dt>
                Delivery
                {order.deliveryFee === 0
                  ? " (free)"
                  : order.slot === Slot.Express
                    ? " (express)"
                    : ` (under ${rupees(freeDeliveryAbove)})`}
              </dt>
              <dd>{rupees(order.deliveryFee)}</dd>
              <dt className="anm-sums-total">Total</dt>
              <dd className="anm-sums-total">{rupees(order.total)}</dd>
            </dl>
            {order.status !== OrderStatus.Cancelled && (
              <p className="anm-cod">
                <b>Cash on delivery:</b> collect {rupees(order.total)} at the door.
              </p>
            )}
          </section>

          <section className="anm-card anm-section">
            <h2>Timeline</h2>
            <Timeline order={order} placedAt={placedEntry?.at || order.createdAt} />
          </section>
        </div>

        <div className="anm-col">
          <section className="anm-card anm-section">
            <h2>Customer</h2>
            <p className="anm-cust-name">{order.customer.name}</p>
            <p className="anm-cust-contact">
              +91 {formatPhone(phone)}
              {order.customer.email && (
                <>
                  <br />
                  <span className="anm-dim">{order.customer.email}</span>
                </>
              )}
            </p>
            <div className="anm-btn-row">
              <a href={`tel:+91${phone}`} className="anm-btn anm-btn--primary">
                Call
              </a>
              <a href={`https://wa.me/91${phone}`} target="_blank" rel="noreferrer" className="anm-btn anm-btn--outline">
                WhatsApp
              </a>
            </div>
          </section>

          <section className="anm-card anm-section anm-section--tight">
            <h2>Delivery address</h2>
            <address className="anm-address">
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
            <p className="anm-small">
              <b>Delivery slot:</b> {order.slot === Slot.Express ? "Express" : "Standard"}
            </p>
          </section>

          <section className="anm-card anm-section">
            <h2>Change status</h2>
            {allowed.length === 0 ? (
              <p className="anm-small">
                This order is {ORDER_STATUS_LABEL[order.status].toLowerCase()}. Its status can't change any more.
              </p>
            ) : (
              <form
                className="anm-status-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (nextStatus) changeStatus(nextStatus, note);
                }}
              >
                <label htmlFor="next-status">New status</label>
                <select id="next-status" value={nextStatus} onChange={(e) => {
                    if (isOneOf(ORDER_STATUSES, e.target.value)) setNextStatus(e.target.value);
                  }}>
                  {allowed.map((s) => (
                    <option key={s} value={s}>
                      {ORDER_STATUS_LABEL[s]}
                    </option>
                  ))}
                </select>
                <p className="anm-small">Only moves allowed from “{ORDER_STATUS_LABEL[order.status]}” are listed.</p>
                <label htmlFor="status-note">
                  Note {nextStatus === OrderStatus.Cancelled ? "(reason, required)" : "(optional)"}
                  <span className="anm-small"> · the customer sees this in My Orders</span>
                </label>
                <textarea
                  id="status-note"
                  ref={noteRef}
                  rows={3}
                  maxLength={300}
                  placeholder={
                    nextStatus === OrderStatus.Cancelled
                      ? "e.g. Customer not reachable after 3 calls"
                      : "e.g. Called customer, will deliver by 6 PM"
                  }
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
                {saveError && (
                  <p className="anm-field-error" role="alert">
                    {saveError}
                  </p>
                )}
                <button type="submit" className="anm-btn anm-btn--primary" disabled={saving}>
                  {saving ? "Saving…" : "Save status"}
                </button>
                {canCancel && <p className="anm-small">Cancelling needs a reason.</p>}
              </form>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

// Every step of the journey: done ones show when and the note typed.
interface TimelineProps {
  order: Order;
  placedAt: string;
}

// A step the order has reached: when, and the note typed (if any).
type TimelineEntry = Pick<StatusChange, "at" | "note">;

function Timeline({ order, placedAt }: TimelineProps) {
  // Last entry per status (an order could in theory pass a status twice).
  const done: Partial<Record<OrderStatus, StatusChange>> = {};
  for (const h of order.statusHistory) done[h.status] = h;
  const cancelled = done[OrderStatus.Cancelled];

  const rows: { status: OrderStatus; entry: TimelineEntry | undefined }[] = ORDER_STEPS.filter((s) => !cancelled || done[s]).map((s) => ({
    status: s,
    entry: s === OrderStatus.New ? { at: placedAt, note: "from the website" } : done[s],
  }));
  if (cancelled) rows.push({ status: OrderStatus.Cancelled, entry: cancelled });

  return (
    <ol className="anm-timeline">
      {rows.map(({ status, entry }) => (
        <li key={status} className={entry ? "is-done" : ""}>
          <span className={`anm-dot${status === OrderStatus.Cancelled ? " anm-dot--cancel" : ""}`} aria-hidden="true" />
          {entry ? (
            <span>
              <b>{STEP_LABEL[status]}</b>
              <br />
              <span className="anm-cell-sub">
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
