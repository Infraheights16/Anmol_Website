import "../styles/YolkQuality.css";

/* PLACEHOLDER — swap for the egg-on-toast shot when it lands in assets. */
import dishImage from "../assets/FinalOml.png";

/* ---------- step illustrations ---------- */

const IconHen = () => (
  <svg viewBox="0 0 80 80" className="yq-step-svg">
    <path d="M26 58c-8-5-10-16-4-24 6-8 17-8 25-2 8 6 9 17 4 25s-17 7-25 1Z" />
    <path d="M42 27c4-4 10-4 14 1" />
    <path d="M56 28l6-4M56 28l6 3" />
    <circle cx="42" cy="33" r="1.8" fill="currentColor" stroke="none" />
    <path d="M23 60l-3 8M34 63v8M46 62l3 8" />
    <path d="M8 70c6-3 12-4 18-3M54 68c6-2 12-2 18 1" />
  </svg>
);

const IconFeed = () => (
  <svg viewBox="0 0 80 80" className="yq-step-svg">
    <path d="M40 58V22" />
    <path d="M40 30c-8 0-12-4-12-11 7 0 12 4 12 11Z" />
    <path d="M40 30c8 0 12-4 12-11-7 0-12 4-12 11Z" />
    <path d="M40 44c-8 0-12-4-12-11 7 0 12 4 12 11Z" />
    <path d="M40 44c8 0 12-4 12-11-7 0-12 4-12 11Z" />
    <circle cx="24" cy="64" r="3.5" />
    <circle cx="36" cy="68" r="3.5" />
    <circle cx="49" cy="64" r="3.5" />
  </svg>
);

const IconEgg = () => (
  <svg viewBox="0 0 80 80" className="yq-step-svg">
    <path d="M40 12c-11 13-17 22-17 30a17 17 0 0 0 34 0c0-8-6-17-17-30Z" />
    <circle cx="40" cy="45" r="9" />
  </svg>
);

const IconCheck = () => (
  <svg viewBox="0 0 80 80" className="yq-step-svg">
    <circle cx="36" cy="35" r="20" />
    <path d="M27 35l7 7 14-15" />
    <path d="M51 50l14 15" />
  </svg>
);

const IconPlate = () => (
  <svg viewBox="0 0 80 80" className="yq-step-svg">
    <circle cx="40" cy="42" r="26" />
    <rect x="26" y="30" width="28" height="24" rx="4" />
    <circle cx="40" cy="42" r="6" />
    <path d="M14 42h52" opacity="0.35" />
  </svg>
);

const STEPS = [
  { icon: <IconHen />, title: "HAPPY HENS", text: ["Raised with care", "and compassion."] },
  { icon: <IconFeed />, title: "NATURAL FEED", text: ["Wholesome nutrition", "for healthy hens."] },
  { icon: <IconEgg />, title: "FRESH EGGS", text: ["Collected daily", "with care."] },
  { icon: <IconCheck />, title: "QUALITY CHECK", text: ["Every egg is checked", "for freshness."] },
  { icon: <IconPlate />, title: "ON YOUR TABLE", text: ["Bringing nutrition", "to your family."] },
];

const Arrow = () => (
  <svg viewBox="0 0 40 24" className="yq-arrow" aria-hidden="true">
    <path d="M4 12h30M27 6l7 6-7 6" />
  </svg>
);

function YolkQuality() {
  return (
    <section className="yolk-quality">

      {/* ---------- LEFT : PROCESS ---------- */}
      <div className="yq-panel">
        <h2 className="yq-title">
          QUALITY YOU CAN SEE. GOODNESS YOU CAN FEEL.
        </h2>

        <div className="yq-flow">
          {STEPS.map((s, i) => (
            <div className="yq-step-wrap" key={s.title}>
              <div className="yq-step">
                <div className="yq-step-icon">{s.icon}</div>

                <h3>{s.title}</h3>

                <p>
                  {s.text[0]}
                  <br />
                  {s.text[1]}
                </p>
              </div>

              {i < STEPS.length - 1 && <Arrow />}
            </div>
          ))}
        </div>
      </div>

      {/* ---------- RIGHT : PHOTO + NOTE ---------- */}
      <div className="yq-photo">
        <img src={dishImage} alt="Anmol egg served on toast" />

        <aside className="yq-note">
          <h3>
            GOODNESS YOU
            <br />
            CAN SEE
          </h3>

          <p>
            Our yolks are naturally rich in colour, flavour and nutrients
            because we never compromise on what matters.
          </p>

          <svg viewBox="0 0 24 24" className="yq-note-leaf">
            <path
              d="M21 3C13 3 5 6 5 13c0 4 3 7 7 7 7 0 9-8 9-17Z"
              fill="currentColor"
              stroke="none"
            />
            <path
              d="M4 21c3-5 7-9 13-12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </aside>
      </div>

    </section>
  );
}

export default YolkQuality;
