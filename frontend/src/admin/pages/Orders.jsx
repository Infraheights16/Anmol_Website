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
    <div className="ad-page">
      <div className="ad-head">
        <div>
          <h1 className="ad-title">Orders</h1>
          <p className="ad-sub">Cash on delivery · newest first</p>
        </div>
        <form
          role="search"
          className="ad-search"
          onSubmit={(e) => {
            e.preventDefault();
            update({ q: search.trim() });
          }}
        >
          <label htmlFor="order-search" className="ad-sr-only">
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
          <button type="submit" className="ad-btn ad-btn--primary">
            Search
          </button>
        </form>
      </div>

      <div role="tablist" aria-label="Filter by status" className="ad-tabs">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={status === t}
            className="ad-tab"
            onClick={() => update({ status: t })}
          >
            {t === "all" ? "All" : ORDER_STATUS_LABEL[t]}
            {data && ` · ${data.counts[t] ?? 0}`}
          </button>
        ))}
      </div>

      {error && <p className="ad-alert">{error}</p>}

      <div className="ad-card ad-table-wrap">
        <table className="ad-table">
          <thead>
            <tr>
              <th scope="col">ORDER</th>
              <th scope="col">PLACED</th>
              <th scope="col">CUSTOMER</th>
              <th scope="col">ITEMS</th>
              <th scope="col" className="ad-right">
                TOTAL
              </th>
              <th scope="col">STATUS</th>
              <th scope="col">
                <span className="ad-sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {data?.orders.map((o) => (
              <tr key={o.id} className={o.status === "new" ? "is-new" : ""}>
                <td className="ad-strong">
                  <Link to={`/admin/orders/${o.id}`} state={{ back: listQuery }}>{o.orderNumber}</Link>
                </td>
                <td className="ad-dim">{formatWhen(o.createdAt)}</td>
                <td>
                  {o.customer.name}
                  <br />
                  <span className="ad-cell-sub">
                    {formatPhone(o.customer.phone)} · {o.address.pincode}
                  </span>
                </td>
                <td>{o.items.map((i) => `${shortPackName(i.name)} × ${i.quantity}`).join(", ")}</td>
                <td className="ad-right ad-semibold">{rupees(o.total)}</td>
                <td>
                  <StatusPill status={o.status} />
                </td>
                <td className="ad-right">
                  <Link to={`/admin/orders/${o.id}`} state={{ back: listQuery }} className="ad-semibold">
                    Open
                  </Link>
                </td>
              </tr>
            ))}
            {data && data.orders.length === 0 && (
              <tr>
                <td colSpan={7} className="ad-empty">
                  {q ? `No orders match "${q}".` : "No orders here yet."}
                </td>
              </tr>
            )}
            {!data && !error && (
              <tr>
                <td colSpan={7} className="ad-empty">
                  Loading…
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {data && data.total > 0 && (
        <div className="ad-pager">
          <span>
            Showing {from}–{to} of {data.total}
            {status === "all" && " · highlighted rows are new and not yet confirmed"}
          </span>
          <div>
            <button
              type="button"
              className="ad-btn ad-btn--ghost"
              disabled={data.page <= 1}
              onClick={() => update({ page: data.page - 1 })}
            >
              ← Previous
            </button>
            <button
              type="button"
              className="ad-btn ad-btn--ghost"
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
