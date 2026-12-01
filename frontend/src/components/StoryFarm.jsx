import "../styles/StoryFarm.css";

import farmImage from "../assets/FarmPic.webp";
import basketImage from "../assets/EggPic.webp";

/* ---- small line icons, same stroke style as the rest of the site ---- */

const IconShelter = () => (
  <svg viewBox="0 0 48 48" className="farm-feature-svg">
    <path d="M6 22 24 9l18 13" />
    <path d="M10 20v18h28V20" />
    <path d="M10 30h28" />
    <path d="M18 38V30h5v8" />
    <path d="M28 38V30h5v8" />
  </svg>
);

const IconFeed = () => (
  <svg viewBox="0 0 48 48" className="farm-feature-svg">
    <path d="M24 42V14" />
    <path d="M24 20c-6 0-9-3-9-8 5 0 9 3 9 8Z" />
    <path d="M24 20c6 0 9-3 9-8-5 0-9 3-9 8Z" />
    <path d="M24 30c-6 0-9-3-9-8 5 0 9 3 9 8Z" />
    <path d="M24 30c6 0 9-3 9-8-5 0-9 3-9 8Z" />
  </svg>
);

const IconWater = () => (
  <svg viewBox="0 0 48 48" className="farm-feature-svg">
    <path d="M24 7s11 13 11 20a11 11 0 0 1-22 0c0-7 11-20 11-20Z" />
    <path d="M18 29c0 4 2.5 6.5 6 7" />
  </svg>
);

const IconHen = () => (
  <svg viewBox="0 0 48 48" className="farm-feature-svg">
    <path d="M17 37c-5-4-6-11-2-16 4-5 10-5.5 15-2 5 3.5 6.5 10 3.5 15S23 42 17 37Z" />
    <path d="M30 19c3-2.5 6.5-2 9 1" />
    <path d="M39 20l4-3" />
    <path d="M39 20l4 2" />
    <circle cx="30" cy="24" r="1.4" />
    <path d="M16 38l-2 5" />
    <path d="M24 40v5" />
  </svg>
);

const IconSustain = () => (
  <svg viewBox="0 0 48 48" className="farm-feature-svg">
    <path d="M24 41c-8 0-13-5-13-12 0-9 8-15 20-17 1 14-3 24-11 26" />
    <path d="M13 42c2-8 6-13 12-16" />
  </svg>
);

const FEATURES = [
  {
    icon: <IconShelter />,
    title: "Spacious & Clean Shelters",
    text: "Healthy hens lay healthy eggs.",
  },
  {
    icon: <IconFeed />,
    title: "Natural Feed",
    text: "A balanced diet for stronger hens and better nutrition.",
  },
  {
    icon: <IconWater />,
    title: "Fresh Water",
    text: "Clean, hygienic water always available.",
  },
  {
    icon: <IconHen />,
    title: "Happy Hens",
    text: "Stress-free hens mean better taste and quality.",
  },
  {
    icon: <IconSustain />,
    title: "Sustainable Farming",
    text: "Caring for our hens today, for a better tomorrow.",
  },
];

const PROMISES = [
  "Purity in every shell",
  "Nutrition in every bite",
  "Honesty in every step",
  "Care for our hens and our planet",
];

function StoryFarm() {
  return (
    <section className="story-farm">

      {/* ---------- TOP LEFT : FARM PHOTO ---------- */}
      <div className="farm-cell farm-cell-photo">
        <img src={farmImage} alt="Anmol Egg farm sheds with free roaming hens" />
      </div>

      {/* ---------- TOP RIGHT : OUR FARM. OUR PRIDE. ---------- */}
      <div className="farm-cell farm-cell-pride">
        <h2 className="farm-pride-title">OUR FARM. OUR PRIDE.</h2>

        <div className="farm-rule">
          <span />
          <svg viewBox="0 0 24 24" className="farm-rule-leaf">
            <path
              d="M21 3C13 3 5 6 5 13c0 4 3 7 7 7 7 0 9-8 9-17Z"
              fill="currentColor"
              stroke="none"
            />
          </svg>
          <span />
        </div>

        <p className="farm-pride-text">
          Our farm is our foundation. Located in a clean and green environment,
          our hens are raised with love, not in cages, and with the freedom
          to roam, peck and live naturally.
        </p>

        <div className="farm-features">
          {FEATURES.map((f) => (
            <div className="farm-feature" key={f.title}>
              <div className="farm-feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ---------- BOTTOM LEFT : OUR PROMISE TO YOU ---------- */}
      <div className="farm-cell farm-cell-promise">
        <h2 className="farm-promise-title">
          OUR PROMISE TO YOU
          <svg viewBox="0 0 24 24" className="farm-promise-leaf">
            <path
              d="M21 3C13 3 5 6 5 13c0 4 3 7 7 7 7 0 9-8 9-17Z"
              fill="currentColor"
              stroke="none"
            />
          </svg>
        </h2>

        <div className="farm-rule farm-rule-light">
          <span />
          <svg viewBox="0 0 24 24" className="farm-rule-leaf">
            <path
              d="M21 3C13 3 5 6 5 13c0 4 3 7 7 7 7 0 9-8 9-17Z"
              fill="currentColor"
              stroke="none"
            />
          </svg>
          <span />
        </div>

        <p className="farm-promise-lead">Every Anmol Egg is a promise of:</p>

        <ul className="farm-promise-list">
          {PROMISES.map((p) => (
            <li key={p}>
              <svg viewBox="0 0 24 24" className="farm-check">
                <path d="M4 12.5 9.5 18 20 6" />
              </svg>
              {p}
            </li>
          ))}
        </ul>

        {/* faint hen watermark */}
        <svg viewBox="0 0 64 64" className="farm-promise-watermark">
          <path d="M22 48c-7-5-8-15-3-22 5-7 14-7.5 21-2.5 7 5 9 14 5 21S30 54 22 48Z" />
          <path d="M40 24c4-3.5 9-3 12.5 1.5" />
          <path d="M52.5 25.5 58 21" />
          <path d="M52.5 25.5 58 28" />
          <path d="M20 50l-3 7" />
          <path d="M31 53v7" />
        </svg>
      </div>

      {/* ---------- BOTTOM RIGHT : BASKET PHOTO ---------- */}
      <div className="farm-cell farm-cell-basket">
        <img src={basketImage} alt="Basket of fresh Anmol eggs" />
      </div>

    </section>
  );
}

export default StoryFarm;
