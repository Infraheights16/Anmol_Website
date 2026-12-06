// Everyone who has ordered, one row per phone number (built from orders:
// v1 has no customer accounts). Search, sort, and jump to their orders.

import { useEffect, useState } from "react";
import { Link, useOutletContext, useSearchParams } from "react-router-dom";
import { isOneOf } from "@shared";
import { api } from "../../api/client";
import type { CustomerRow, CustomerSort, Paged } from "../../types/api";
import type { AdminOutletContext } from "../AdminLayout";
import StatusPill from "../StatusPill";
import { formatPhone, formatWhen, rupees } from "../format";

const SORTS: { key: CustomerSort; label: string }[] = [
  { key: "recent", label: "Recent" },
  { key: "orders", label: "Most orders" },
  { key: "spent", label: "Top spenders" },
];
const PAGE_SIZE = 20; // same as the server
const SORT_KEYS = SORTS.map((s) => s.key);

/** GET /api/admin/customers */
type CustomersPage = Paged & { customers: CustomerRow[] };

/** The URL params update() can change. */
interface ListParams {
  sort: CustomerSort;
  q: string;
  page: number;
}

export default function Customers() {
  const { handleError } = useOutletContext<AdminOutletContext>();
  const [params, setParams] = useSearchParams();
  const sortParam = params.get("sort");
  const sort: CustomerSort = isOneOf(SORT_KEYS, sortParam) ? sortParam : "recent";
  const q = params.get("q") || "";
  const page = Number(params.get("page")) || 1;

  const [search, setSearch] = useState(q);
  const [data, setData] = useState<CustomersPage | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let stale = false;
    api
      .get<CustomersPage>(`/admin/customers?${new URLSearchParams({ sort, q, page: String(page) })}`)
      .then((d) => {
        if (stale) return;
        setData(d);
        setError("");
      })
      .catch((err: unknown) => {
        if (!stale) setError(handleError(err));
      });
    return () => {
      stale = true;
    };
  }, [sort, q, page, handleError]);

  function update(next: Partial<ListParams>) {
    const merged: ListParams = { sort, q, page: 1, ...next };
    const clean: Record<string, string> = {};
    if (merged.sort !== "recent") clean.sort = merged.sort;
    if (merged.q) clean.q = merged.q;
    if (merged.page > 1) clean.page = String(merged.page);
    setParams(clean);
  }

  const from = data ? (data.page - 1) * PAGE_SIZE + 1 : 0;
  const to = data ? from + data.customers.length - 1 : 0;

  return (
    <div className="anm-page">
      <div className="anm-head">
        <div>
          <h1 className="anm-title">Customers</h1>
          <p className="anm-sub">Everyone who has ordered, one row per phone number · built from orders</p>
        </div>
        <form
          role="search"
          className="anm-search"
          onSubmit={(e) => {
            e.preventDefault();
            update({ q: search.trim() });
          }}
        >
          <label htmlFor="customer-search" className="anm-sr-only">
            Search customers
          </label>
          <input
            id="customer-search"
            type="search"
            placeholder="Name or phone"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              if (!e.target.value && q) update({ q: "" });
            }}
          />
          <button type="submit" className="anm-btn anm-btn--primary">
            Search
          </button>
        </form>
      </div>

      <div role="tablist" aria-label="Sort customers" className="anm-tabs">
        {SORTS.map((s) => (
          <button
            key={s.key}
            type="button"
            role="tab"
            aria-selected={sort === s.key}
            className="anm-tab"
            onClick={() => update({ sort: s.key })}
          >
            {s.label}
          </button>
        ))}
      </div>

      {error && <p className="anm-alert">{error}</p>}

      <div className="anm-card anm-table-wrap">
        <table className="anm-table">
          <thead>
            <tr>
              <th scope="col">CUSTOMER</th>
              <th scope="col">ADDRESS</th>
              <th scope="col" className="anm-right">
                ORDERS
              </th>
              <th scope="col" className="anm-right">
                SPENT
              </th>
              <th scope="col">LAST ORDER</th>
              <th scope="col">
                <span className="anm-sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {data?.customers.map((c) => (
              <tr key={c.phone}>
                <td>
                  <span className="anm-semibold">{c.name}</span>
                  {c.orders > 1 && <span className="anm-pill anm-pill--repeat">Repeat</span>}
                  <br />
                  <span className="anm-cell-sub">
                    +91 {formatPhone(c.phone)}
                    {c.email && ` · ${c.email}`}
                  </span>
                  {c.otherNames.length > 0 && (
                    <>
                      <br />
                      <span className="anm-cell-sub">Also ordered as {c.otherNames.join(", ")}</span>
                    </>
                  )}
                </td>
                <td className="anm-cell-addr">
                  {c.address.line1}
                  <br />
                  <span className="anm-cell-sub">
                    {c.address.city} – {c.address.pincode}
                  </span>
                </td>
                <td className="anm-right">
                  <span className="anm-semibold">{c.orders}</span>
                  {c.cancelled > 0 && (
                    <>
                      <br />
                      <span className="anm-cell-sub">{c.cancelled} cancelled</span>
                    </>
                  )}
                </td>
                <td className="anm-right anm-semibold">{rupees(c.spent)}</td>
                <td>
                  {formatWhen(c.lastOrderAt)}
                  <br />
                  <span className="anm-cell-sub anm-inline-pill">
                    {c.lastOrderNumber} <StatusPill status={c.lastStatus} />
                  </span>
                </td>
                <td className="anm-right anm-cell-actions">
                  <Link to={`/admin/orders?q=${c.phone}`} className="anm-semibold">
                    Orders
                  </Link>
                  <a href={`tel:+91${c.phone}`}>Call</a>
                  <a href={`https://wa.me/91${c.phone}`} target="_blank" rel="noreferrer">
                    WhatsApp
                  </a>
                </td>
              </tr>
            ))}
            {data && data.customers.length === 0 && (
              <tr>
                <td colSpan={6} className="anm-empty">
                  {q ? `No customers match "${q}".` : "No customers yet. They appear here after their first order."}
                </td>
              </tr>
            )}
            {!data && !error && (
              <tr>
                <td colSpan={6} className="anm-empty">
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
            Showing {from}–{to} of {data.total} customer{data.total === 1 ? "" : "s"} · “Spent” leaves out cancelled
            orders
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
