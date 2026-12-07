import type { ReactNode } from "react";
import "../styles/HomeStats.css";
import { STATS, type StatId } from "../data/homeStats";

const IconHen = () => (
  <svg viewBox="0 0 48 48" className="hs-icon" aria-hidden="true">
    <path d="M18 38c-6-4-7-12-2-17 5-5 12-5 17-1 5 4 6 11 2 16s-11 6-17 2Z" />
    <path d="M31 20c3-2.5 7-2 9.5 1M40.5 21 45 18M40.5 21l4.5 2" />
    <path d="M17 39l-2 5M25 41v5" />
  </svg>
);

const IconEgg = () => (
  <svg viewBox="0 0 48 48" className="hs-icon" aria-hidden="true">
    <path d="M24 7c-7 8-11 15-11 21a11 11 0 0 0 22 0c0-6-4-13-11-21Z" />
  </svg>
);

const IconFamily = () => (
  <svg viewBox="0 0 48 48" className="hs-icon" aria-hidden="true">
    <circle cx="17" cy="16" r="6" />
    <circle cx="32" cy="18" r="5" />
    <path d="M7 40c0-6 4.5-10 10-10s10 4 10 10" />
    <path d="M28 40c0-5 3.5-8.5 8-8.5s8 3.5 8 8.5" />
  </svg>
);

const IconStore = () => (
  <svg viewBox="0 0 48 48" className="hs-icon" aria-hidden="true">
    <path d="M9 20v20h30V20" />
    <path d="M6 20 10 9h28l4 11Z" />
    <path d="M19 40V29h10v11" />
  </svg>
);

const IconRosette = () => (
  <svg viewBox="0 0 48 48" className="hs-icon" aria-hidden="true">
    <circle cx="24" cy="19" r="12" />
    <path d="M18 28 15 44l9-5 9 5-3-16" />
    <path d="M19 19l4 4 7-7" />
  </svg>
);

const ICONS: Record<StatId, ReactNode> = {
  hens: <IconHen />,
  eggs: <IconEgg />,
  families: <IconFamily />,
  retail: <IconStore />,
  years: <IconRosette />,
};

function HomeStats() {
  return (
    <section className="home-stats" aria-label="Anmol in numbers">
      <ul>
        {STATS.map((s) => (
          <li key={s.id}>
            <span className="hs-icon-wrap">{ICONS[s.id]}</span>
            <strong className="hs-value">{s.value}</strong>
            <span className="hs-label">
              {s.label.map((l) => (
                <em key={l}>{l}</em>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default HomeStats;
