// Small chart components drawn with plain SVG: no chart library, so the
// admin bundle stays small. One series per chart, so no legend is needed
// (the card title names it). Every chart has hover tooltips and a table.

import { useLayoutEffect, useRef, useState } from "react";

const BAR = "#2f7a45"; // brand green, a step brighter so bars read as data
const BAR_HOVER = "#17351f";
const GRID = "#ece5d6";

// Width of an element, kept up to date as the window resizes.
function useWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

// 0 .. a "round" maximum, in 4 steps: 0, 5, 10, 15, 20.
function niceTicks(max) {
  if (max <= 0) return [0, 1];
  const rough = max / 4;
  const pow = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((m) => m * pow).find((s) => s >= rough);
  const ticks = [];
  for (let v = 0; v <= max + step * 0.001; v += step) ticks.push(v);
  if (ticks[ticks.length - 1] < max) ticks.push(ticks[ticks.length - 1] + step);
  return ticks;
}

// A bar with rounded top corners (r) and a square bottom on the baseline.
function barPath(x, y, w, h, r) {
  r = Math.min(r, w / 2, h);
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
}

/**
 * Vertical bars over time.
 * data: [{ key, label, value }], format: value -> text, tooltip: row -> text
 */
export function ColumnChart({ data, format, tooltip, height = 240, ariaLabel }) {
  const [ref, width] = useWidth();
  const [hover, setHover] = useState(null);

  const m = { top: 12, right: 8, bottom: 28, left: 48 };
  const innerW = Math.max(0, width - m.left - m.right);
  const innerH = height - m.top - m.bottom;
  const ticks = niceTicks(Math.max(...data.map((d) => d.value), 0));
  const max = ticks[ticks.length - 1];
  const band = data.length ? innerW / data.length : 0;
  const barW = Math.max(2, Math.min(36, band * 0.62));
  const y = (v) => m.top + innerH - (v / max) * innerH;
  const labelEvery = Math.ceil(data.length / Math.max(1, Math.floor(innerW / 56)));

  const h = hover != null ? data[hover] : null;

  return (
    <div className="anm-chart" ref={ref} onMouseLeave={() => setHover(null)}>
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label={ariaLabel}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={m.left} x2={width - m.right} y1={y(t)} y2={y(t)} stroke={GRID} />
              <text x={m.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="anm-axis">
                {format(t)}
              </text>
            </g>
          ))}
          {data.map((d, i) => {
            const cx = m.left + band * i + band / 2;
            const top = y(d.value);
            return (
              <g key={d.key}>
                {d.value > 0 && (
                  <path
                    d={barPath(cx - barW / 2, top, barW, m.top + innerH - top, 4)}
                    fill={hover === i ? BAR_HOVER : BAR}
                  />
                )}
                {i % labelEvery === 0 && (
                  <text x={cx} y={height - 8} textAnchor="middle" className="anm-axis">
                    {d.label}
                  </text>
                )}
                {/* Hit target: the whole column, much bigger than the bar */}
                <rect
                  x={m.left + band * i}
                  y={m.top}
                  width={band}
                  height={innerH}
                  fill="transparent"
                  tabIndex={0}
                  aria-label={tooltip(d)}
                  onMouseEnter={() => setHover(i)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                />
              </g>
            );
          })}
        </svg>
      )}
      {h && (
        <div
          className="anm-tooltip"
          style={{
            left: Math.min(Math.max(m.left + band * hover + band / 2, 70), width - 70),
            top: Math.max(y(h.value) - 10, 0),
          }}
        >
          {tooltip(h)}
        </div>
      )}
    </div>
  );
}

/**
 * Horizontal bars with the name and value written next to each bar.
 * rows: [{ key, label, value, note? }]
 */
export function BarList({ rows, format, empty = "Nothing yet." }) {
  const max = Math.max(...rows.map((r) => r.value), 0);
  if (max === 0) return <p className="anm-small">{empty}</p>;
  return (
    <ul className="anm-barlist">
      {rows.map((r) => (
        <li key={r.key} title={r.note}>
          <span className="anm-barlist-label">{r.label}</span>
          <span className="anm-barlist-value">{format(r.value)}</span>
          <span className="anm-barlist-track" aria-hidden="true">
            <span className="anm-barlist-bar" style={{ width: `${(r.value / max) * 100}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}
