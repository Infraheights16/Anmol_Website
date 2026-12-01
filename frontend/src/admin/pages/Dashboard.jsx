// The admin's first screen: headline numbers + charts for a date range.

import { useEffect, useState } from "react";
import { Link, useOutletContext, useSearchParams } from "react-router-dom";
import { api } from "../../api/client";
import { BarList, ColumnChart } from "../charts";
import { ORDER_STATUS_LABEL, rupees, shortPackName } from "../format";

const RANGES = [7, 14, 30, 90];

// "2026-12-01" -> "1 Dec"
const shortDate = (key) =>
  new Date(`${key}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export default function Dashboard() {
  const { handleError } = useOutletContext();
  const [params, setParams] = useSearchParams();
  const days = RANGES.includes(Number(params.get("days"))) ? Number(params.get("days")) : 14;

  const [metric, setMetric] = useState("orders"); // or "value"
  const [showTable, setShowTable] = useState(false);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let stale = false;
    api
      .get(`/admin/stats?days=${days}`)
      .then((d) => {
        if (stale) return;
        setStats(d);
        setError("");
      })
      .catch((err) => {
        if (!stale) setError(handleError(err));
      });
    return () => {
      stale = true;
    };
  }, [days, handleError]);

  const isValue = metric === "value";
  const fmt = isValue ? rupees : (n) => String(n);
  const daily =
    stats?.daily.map((d) => ({
      key: d.date,
      label: shortDate(d.date),
      value: isValue ? d.value : d.orders,
      orders: d.orders,
      money: d.value,
    })) || [];

  return (
    <div className="anm-page">
      <div className="anm-head">
        <div>
          <h1 className="anm-title">Dashboard</h1>
          <p className="anm-sub">
            {stats ? `${shortDate(stats.from)} – today` : "Loading…"} · cancelled orders are left out
          </p>
        </div>
        <div role="tablist" aria-label="Date range" className="anm-tabs">
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              role="tab"
              aria-selected={days === r}
              className="anm-tab"
              onClick={() => setParams(r === 14 ? {} : { days: r })}
            >
              {r} days
            </button>
          ))}
        </div>
      </div>

      {error && <p className="anm-alert">{error}</p>}

      {stats && (
        <>
          <div className="anm-stats">
            <Stat label="Orders" value={stats.totals.orders} sub={`${stats.today.orders} today`} />
            <Stat label="Order value" value={rupees(stats.totals.value)} sub={`${rupees(stats.today.value)} today`} />
            <Stat label="Average order" value={rupees(stats.totals.avgOrder)} sub="per order, incl. delivery" />
            <Stat
              label="Waiting to confirm"
              value={stats.byStatus.new}
              sub={
                <Link to="/admin/orders?status=new" className="anm-semibold">
                  Open new orders →
                </Link>
              }
              highlight={stats.byStatus.new > 0}
            />
          </div>

          <section className="anm-card anm-section">
            <div className="anm-chart-head">
              <h2>{isValue ? "Order value per day" : "Orders per day"}</h2>
              <div className="anm-seg" role="group" aria-label="Show">
                <button type="button" aria-pressed={!isValue} onClick={() => setMetric("orders")}>
                  Orders
                </button>
                <button type="button" aria-pressed={isValue} onClick={() => setMetric("value")}>
                  Value (₹)
                </button>
              </div>
            </div>

            {showTable ? (
              <div className="anm-table-wrap anm-chart-table">
                <table className="anm-table">
                  <thead>
                    <tr>
                      <th scope="col">DAY</th>
                      <th scope="col" className="anm-right">
                        ORDERS
                      </th>
                      <th scope="col" className="anm-right">
                        ORDER VALUE
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...daily].reverse().map((d) => (
                      <tr key={d.key}>
                        <td>{d.label}</td>
                        <td className="anm-right">{d.orders}</td>
                        <td className="anm-right">{rupees(d.money)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <ColumnChart
                data={daily}
                format={isValue ? (n) => (n >= 1000 ? `₹${n / 1000}k` : `₹${n}`) : fmt}
                tooltip={(d) =>
                  `${d.label}: ${d.orders} order${d.orders === 1 ? "" : "s"} · ${rupees(d.money)}`
                }
                ariaLabel={`${isValue ? "Order value" : "Orders"} per day for the last ${days} days`}
              />
            )}
            <button type="button" className="anm-link-btn" onClick={() => setShowTable((t) => !t)}>
              {showTable ? "Show chart" : "Show as table"}
            </button>
          </section>

          <div className="anm-cols">
            <section className="anm-card anm-section anm-col">
              <h2>Packs sold</h2>
              <BarList
                rows={stats.byPack.map((p) => ({
                  key: p.slug,
                  label: shortPackName(p.name),
                  value: p.units,
                  note: `${rupees(p.value)} of items`,
                }))}
                format={(n) => `${n} pack${n === 1 ? "" : "s"}`}
                empty="No packs sold in this period."
              />
            </section>
            <section className="anm-card anm-section anm-col">
              <h2>Orders by status</h2>
              <BarList
                rows={Object.entries(stats.byStatus).map(([s, n]) => ({
                  key: s,
                  label: ORDER_STATUS_LABEL[s],
                  value: n,
                }))}
                format={String}
                empty="No orders in this period."
              />
              <p className="anm-small">Includes cancelled orders ({stats.totals.cancelled}).</p>
            </section>
          </div>
        </>
      )}
    </div>
  );
}

function Stat({ label, value, sub, highlight }) {
  return (
    <div className={`anm-card anm-stat${highlight ? " is-highlight" : ""}`}>
      <p className="anm-stat-label">{label}</p>
      <p className="anm-stat-value">{value}</p>
      <p className="anm-stat-sub">{sub}</p>
    </div>
  );
}
