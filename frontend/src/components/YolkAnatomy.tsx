import "../styles/YolkAnatomy.css";

/* AnatomyEgg.webp is YolkHalf.webp with the background keyed out — the
   original has no alpha, so its #F5EBE2 field would draw a rectangle
   against the page cream. */
import eggImage from "../assets/AnatomyEgg.webp";

/* Callout anchor points, in % of the stage box. These match the polyline
   end points in the connector SVG below (viewBox 1000x600). */
const DOTS = [
  { key: "shell", left: "42.7%", top: "27.3%" },
  { key: "yolk", left: "54.0%", top: "36.7%" },
  { key: "albumen", left: "41.7%", top: "56.0%" },
  { key: "freshness", left: "57.9%", top: "56.0%" },
];

const PILLARS = [
  {
    label: ["HIGH IN", "PROTEIN"],
    icon: (
      <svg viewBox="0 0 40 40" className="ya-pillar-svg">
        <path d="M20 6c-6 8-9 12.5-9 17a9 9 0 0 0 18 0c0-4.5-3-9-9-17Z" />
        <path d="M15 25c.5 3.5 2.5 5.5 5.5 6" />
      </svg>
    ),
  },
  {
    label: ["NATURALLY", "NUTRITIOUS"],
    icon: (
      <svg viewBox="0 0 40 40" className="ya-pillar-svg">
        <path d="M20 21c0-6 2.5-10 6-13 2.5 5 2 11-1.5 14.5S20 26 20 21Z" />
        <path d="M19 22c-2.5-4.5-6.5-6.5-10.5-7 .5 5.5 3.5 10 8 11.5" />
        <path d="M20 34c0-7 2-11 6-14" />
        <path d="M20 34c-1-5-3.5-8-7-10" />
      </svg>
    ),
  },
  {
    label: ["HYGIENICALLY", "PACKED"],
    icon: (
      <svg viewBox="0 0 40 40" className="ya-pillar-svg">
        <path d="M20 5l12 4.5v9c0 8-5 13.5-12 16-7-2.5-12-8-12-16v-9L20 5Z" />
        <path d="M14.5 20.5l4 4 8-8.5" />
      </svg>
    ),
  },
  {
    label: ["SOURCE OF", "VITAMINS"],
    icon: (
      <svg viewBox="0 0 40 40" className="ya-pillar-svg">
        <circle cx="20" cy="20" r="7.5" />
        <path d="M20 4v4M20 32v4M4 20h4M32 20h4M8.7 8.7l2.9 2.9M28.4 28.4l2.9 2.9M31.3 8.7l-2.9 2.9M11.6 28.4l-2.9 2.9" />
      </svg>
    ),
  },
];

function YolkAnatomy() {
  return (
    <section className="yolk-anatomy">

      {/* ---------- HEADING ---------- */}
      <header className="ya-heading">
        <h2>ANATOMY OF AN ANMOL EGG</h2>
        <p>Every part of an Anmol Egg is crafted by nature to perfection.</p>
      </header>

      {/* ---------- STAGE ---------- */}
      <div className="ya-stage">

        {/*
          Connector lines. preserveAspectRatio="none" lets the polylines
          stretch with the stage; vector-effect keeps the stroke weight and
          dash pattern constant so they never smear.
        */}
        <svg
          className="ya-lines"
          viewBox="0 0 1000 600"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polyline points="236,65 355,65 427,164" />
          <polyline points="718,65 630,65 540,220" />
          <polyline points="230,336 417,336" />
          <polyline points="718,336 579,336" />
        </svg>

        {DOTS.map((d) => (
          <span
            key={d.key}
            className="ya-dot"
            style={{ left: d.left, top: d.top }}
          />
        ))}

        {/* left callouts */}
        <div className="ya-col ya-col-left">
          <div className="ya-item">
            <h3>STRONG SHELL</h3>
            <p>
              Naturally strong shell{" "}
              <br />
              that protects the{" "}
              <br />
              goodness inside.
            </p>
          </div>

          <div className="ya-item">
            <h3>THICK ALBUMEN</h3>
            <p>
              The thick egg white{" "}
              <br />
              which is a sign of{" "}
              <br />
              freshness.
            </p>
          </div>
        </div>

        {/* the egg */}
        <div className="ya-egg">
          <img src={eggImage} alt="Cross section of an Anmol egg" />
        </div>

        {/* right callouts */}
        <div className="ya-col ya-col-right">
          <div className="ya-item">
            <h3>RICH YOLK</h3>
            <p>
              Naturally vibrant yolk{" "}
              <br />
              packed with essential{" "}
              <br />
              nutrients.
            </p>
          </div>

          <div className="ya-item">
            <h3>FRESHNESS MATTERS</h3>
            <p>
              From farm to table,{" "}
              <br />
              we ensure superior{" "}
              <br />
              freshness always.
            </p>
          </div>
        </div>

      </div>

      {/* ---------- PILLAR BAR ---------- */}
      <div className="ya-pillars">
        {PILLARS.map((p) => (
          <div className="ya-pillar" key={p.label.join(" ")}>
            {p.icon}
            <span>
              {p.label[0]}{" "}
              <br />
              {p.label[1]}
            </span>
          </div>
        ))}
      </div>

    </section>
  );
}

export default YolkAnatomy;
