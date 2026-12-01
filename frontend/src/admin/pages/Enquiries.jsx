// Contact-form messages: list on the left, the open one on the right.

import { useEffect, useRef, useState } from "react";
import { useOutletContext, useSearchParams } from "react-router-dom";
import { api } from "../../api/client";
import StatusPill from "../StatusPill";
import { ENQUIRY_STATUS_LABEL, formatPhone, formatWhen } from "../format";

const TABS = ["new", "replied", "closed", "all"];

export default function Enquiries() {
  const { handleError, refreshSummary } = useOutletContext();
  const [params, setParams] = useSearchParams();
  const status = params.get("status") || "new";

  const [data, setData] = useState(null);
  // The enquiry open on the right.
  const [selected, setSelected] = useState(null);
  // true right after "Mark as replied": keep it open even though it has
  // just left the "New" list.
  const keepOpen = useRef(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const detailRef = useRef(null);

  // Bumped after a change, to reload the list (and its tab counts).
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let stale = false;
    api
      .get(`/admin/enquiries?status=${status}`)
      .then((d) => {
        if (stale) return;
        setData(d);
        setError("");
        // Keep the open enquiry if it's still listed, else open the first.
        // Read the ref NOW: React runs the updater below later, after
        // this function has already reset the ref.
        const keep = keepOpen.current;
        keepOpen.current = false;
        setSelected((cur) => {
          const fresh = cur && d.enquiries.find((e) => e.id === cur.id);
          if (fresh) return fresh;
          if (cur && keep) return cur;
          return d.enquiries[0] ?? null;
        });
      })
      .catch((err) => {
        if (!stale) setError(handleError(err));
      });
    return () => {
      stale = true;
    };
  }, [status, reloadKey, handleError]);

  async function setStatus(next) {
    setBusy(true);
    try {
      const d = await api.patch(`/admin/enquiries/${selected.id}`, { status: next });
      setSelected(d.enquiry);
      keepOpen.current = true;
      setReloadKey((k) => k + 1);
      refreshSummary();
    } catch (err) {
      setError(handleError(err));
    } finally {
      setBusy(false);
    }
  }

  function open(enquiry) {
    setSelected(enquiry);
    // On a phone the detail is below the list: bring it into view.
    if (window.matchMedia("(max-width: 900px)").matches) {
      setTimeout(() => detailRef.current?.scrollIntoView({ behavior: "smooth" }), 0);
    }
  }

  return (
    <div className="anm-page">
      <div>
        <h1 className="anm-title">Enquiries</h1>
        <p className="anm-sub">Messages from the website's Contact form</p>
      </div>

      <div role="tablist" aria-label="Filter by status" className="anm-tabs">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={status === t}
            className="anm-tab"
            onClick={() => setParams(t === "new" ? {} : { status: t })}
          >
            {t === "all" ? "All" : ENQUIRY_STATUS_LABEL[t]}
            {data && ` · ${data.counts[t] ?? 0}`}
          </button>
        ))}
      </div>

      {error && <p className="anm-alert">{error}</p>}

      <div className="anm-cols">
        <ul className="anm-enq-list">
          {data?.enquiries.map((e) => (
            <li key={e.id}>
              <button
                type="button"
                className={`anm-enq-item${e.id === selected?.id ? " is-selected" : ""}`}
                aria-current={e.id === selected?.id ? "true" : undefined}
                onClick={() => open(e)}
              >
                <span className="anm-enq-top">
                  <span className={e.status === "new" ? "anm-strong" : "anm-semibold"}>{e.name}</span>
                  <span className="anm-enq-when">{formatWhen(e.createdAt)}</span>
                </span>
                <span className={`anm-enq-subject${e.status === "new" ? " is-new" : ""}`}>
                  {e.subject}
                  {e.status !== "new" && ` · ${ENQUIRY_STATUS_LABEL[e.status]}`}
                </span>
                <span className="anm-enq-preview">{e.message}</span>
              </button>
            </li>
          ))}
          {data && data.enquiries.length === 0 && (
            <li className="anm-card anm-empty">
              {status === "new" ? "No new enquiries. All caught up!" : "Nothing here."}
            </li>
          )}
          {data && data.total > data.enquiries.length && (
            <li className="anm-small">Showing the newest {data.enquiries.length} of {data.total}.</li>
          )}
        </ul>

        <section ref={detailRef} className="anm-card anm-enq-detail" aria-live="polite">
          {!selected ? (
            <p className="anm-dim">{data ? "Pick an enquiry to read it." : "Loading…"}</p>
          ) : (
            <>
              <div className="anm-head-left">
                <h2 className="anm-enq-name">{selected.name}</h2>
                <StatusPill status={selected.status} kind="enquiry" />
              </div>
              <dl className="anm-enq-facts">
                <dt>Subject</dt>
                <dd className="anm-semibold">{selected.subject}</dd>
                <dt>Phone</dt>
                <dd>+91 {formatPhone(selected.phone)}</dd>
                <dt>Email</dt>
                <dd className="anm-break">{selected.email}</dd>
                <dt>Received</dt>
                <dd>{formatWhen(selected.createdAt)}</dd>
              </dl>
              <blockquote className="anm-enq-message">{selected.message}</blockquote>
              <div className="anm-btn-row">
                <a
                  className="anm-btn anm-btn--primary anm-btn--tall anm-grow-2"
                  href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                >
                  Reply by email
                </a>
                <a className="anm-btn anm-btn--outline anm-btn--tall" href={`tel:+91${selected.phone}`}>
                  Call
                </a>
                <a
                  className="anm-btn anm-btn--outline anm-btn--tall"
                  href={`https://wa.me/91${selected.phone}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp
                </a>
              </div>
              <div className="anm-btn-row anm-btn-row--split">
                {selected.status !== "replied" && (
                  <button type="button" className="anm-btn anm-btn--ghost" disabled={busy} onClick={() => setStatus("replied")}>
                    Mark as replied
                  </button>
                )}
                {selected.status !== "closed" && (
                  <button type="button" className="anm-btn anm-btn--ghost anm-btn--grey" disabled={busy} onClick={() => setStatus("closed")}>
                    Close
                  </button>
                )}
                {selected.status !== "new" && (
                  <button type="button" className="anm-btn anm-btn--ghost anm-btn--grey" disabled={busy} onClick={() => setStatus("new")}>
                    Mark as new
                  </button>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
