// Orders list. Filter tab, search text and page live in the URL
// (?status=new&q=1048&page=2), so Back, refresh and "← All orders" all
// return to exactly the same view.

import { useEffect, useState } from "react";
import { Link, useLocation, useOutletContext, useSearchParams } from "react-router-dom";
import { api } from "../../api/client";
import StatusPill from "../StatusPill";
import { ORDER_STATUS_LABEL, formatPhone, formatWhen, rupees, shortPackName } from "../format";

const TABS = ["all", "new", "confirmed", "packed", "out_for_delivery", "delivered", "cancelled"];
const PAGE_SIZE = 20; // same as the server

export default function Orders() {
  const { handleError } = useOutletContext();
  const [params, setParams] = useSearchParams();
  const { search: listQuery } = useLocation(); // "?status=new" - so the order page can link back here
  const status = params.get("status") || "all";
  const q = params.get("q") || "";
  const page = Number(params.get("page")) || 1;

  const [search, setSearch] = useState(q);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const qs = new URLSearchParams({ status, q, page });
    let stale = false; // ignore an old answer that arrives after a newer one
    api
      .get(`/admin/orders?${qs}`)
      .then((d) => {
        if (stale) return;
        setData(d);
        setError("");
      })
      .catch((err) => {
        if (!stale) setError(handleError(err));
      });
    return () => {
      stale = true;
    };
  }, [status, q, page, handleError]);

  // Change some params, keep the rest. A new filter/search starts at page 1.
  function update(next) {
    const merged = { status, q, page: 1, ...next };
    const clean = {};
    if (merged.status !== "all") clean.status = merged.status;
    if (merged.q) clean.q = merged.q;
    if (merged.page > 1) clean.page = merged.page;
    setParams(clean);
  }

  const from = data ? (data.page - 1) * PAGE_SIZE + 1 : 0;
  const to = data ? from + data.orders.length - 1 : 0;

  return (
    <div className="anm-page">
      <div className="anm-head">
        <div>
          <h1 className="anm-title">Orders</h1>
          <p className="anm-sub">Cash on delivery · newest first</p>
        </div>
        <form
          role="search"
          className="anm-search"
          onSubmit={(e) => {
            e.preventDefault();
            update({ q: search.trim() });
          }}
        >
          <label htmlFor="order-search" className="anm-sr-only">
            Search orders
          </label>
          <input
            id="order-search"
            type="search"
            placeholder="Order no., phone or name, e.g. 1048"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              if (!e.target.value && q) update({ q: "" }); // cleared with the ×
            }}
          />
          <button type="submit" className="anm-btn anm-btn--primary">
            Search
          </button>
        </form>
      </div>

      <div role="tablist" aria-label="Filter by status" className="anm-tabs">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={status === t}
            className="anm-tab"
            onClick={() => update({ status: t })}
          >
            {t === "all" ? "All" : ORDER_STATUS_LABEL[t]}
            {data && ` · ${data.counts[t] ?? 0}`}
          </button>
        ))}
      </div>

      {error && <p className="anm-alert">{error}</p>}

      <div className="anm-card anm-table-wrap">
        <table className="anm-table">
          <thead>
            <tr>
              <th scope="col">ORDER</th>
              <th scope="col">PLACED</th>
              <th scope="col">CUSTOMER</th>
              <th scope="col">ITEMS</th>
              <th scope="col" className="anm-right">
                TOTAL
              </th>
              <th scope="col">STATUS</th>
              <th scope="col">
                <span className="anm-sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {data?.orders.map((o) => (
              <tr key={o.id} className={o.status === "new" ? "is-new" : ""}>
                <td className="anm-strong">
                  <Link to={`/admin/orders/${o.id}`} state={{ back: listQuery }}>{o.orderNumber}</Link>
                </td>
                <td className="anm-dim">{formatWhen(o.createdAt)}</td>
                <td>
                  {o.customer.name}
                  <br />
                  <span className="anm-cell-sub">
                    {formatPhone(o.customer.phone)} · {o.address.pincode}
                  </span>
                </td>
                <td>{o.items.map((i) => `${shortPackName(i.name)} × ${i.quantity}`).join(", ")}</td>
                <td className="anm-right anm-semibold">{rupees(o.total)}</td>
                <td>
                  <StatusPill status={o.status} />
                </td>
                <td className="anm-right">
                  <Link to={`/admin/orders/${o.id}`} state={{ back: listQuery }} className="anm-semibold">
                    Open
                  </Link>
                </td>
              </tr>
            ))}
            {data && data.orders.length === 0 && (
              <tr>
                <td colSpan={7} className="anm-empty">
                  {q ? `No orders match "${q}".` : "No orders here yet."}
                </td>
              </tr>
            )}
            {!data && !error && (
              <tr>
                <td colSpan={7} className="anm-empty">
                  Loading…
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {data && data.total > 0 && (
        <div className="anm-pager">
          <span>
            Showing {from}–{to} of {data.total}
            {status === "all" && " · highlighted rows are new and not yet confirmed"}
          </span>
          <div>
            <button
              type="button"
              className="anm-btn anm-btn--ghost"
              disabled={data.page <= 1}
              onClick={() => update({ page: data.page - 1 })}
            >
              ← Previous
            </button>
            <button
              type="button"
              className="anm-btn anm-btn--ghost"
              disabled={data.page >= data.pages}
              onClick={() => update({ page: data.page + 1 })}
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
