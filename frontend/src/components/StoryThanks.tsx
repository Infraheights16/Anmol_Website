import "../styles/StoryThanks.css";

import familyImage from "../assets/New.webp";
import eggImage from "../assets/Egg.webp";
import farmImage from "../assets/Farm Image.webp";
import hennImage from "../assets/Henn.webp";

const CARDS = [
  { image: familyImage, label: "For Your Family" },
  { image: eggImage, label: "For Better Nutrition" },
  { image: farmImage, label: "For Our Planet" },
  { image: hennImage, label: "For Happy Hens" },
];

const PILLARS = [
  {
    label: "Farm Fresh Everyday",
    icon: (
      <svg viewBox="0 0 24 24" className="pillar-svg">
        <path d="M12 3c-3 4-5 7-5 10a5 5 0 0 0 10 0c0-3-2-6-5-10Z" />
      </svg>
    ),
  },
  {
    label: "High in Protein",
    icon: (
      <svg viewBox="0 0 24 24" className="pillar-svg">
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.4 19 2c1 2 2 4.12 2 7 0 6-4 11-10 11Z" />
        <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
      </svg>
    ),
  },
  {
    label: "Naturally Nutritious",
    icon: (
      <svg viewBox="0 0 24 24" className="pillar-svg">
        <path d="M12 21c-4 0-7-3-7-7 0-5 4-8 11-9 0 8-2 14-6 15Z" />
        <path d="M6 21c1-4 3-6.5 6-8" />
      </svg>
    ),
  },
  {
    label: "Hygienically Packed",
    icon: (
      <svg viewBox="0 0 24 24" className="pillar-svg">
        <path d="M12 3l8 3.5v5c0 5-3.5 8.5-8 9.5-4.5-1-8-4.5-8-9.5v-5L12 3Z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
  },
];

function StoryThanks() {
  return (
    <section className="story-thanks">

      {/* ---------- HEADING ---------- */}
      <div className="thanks-heading">
        <h2>THANK YOU FOR BEING A PART OF OUR JOURNEY.</h2>

        <p className="thanks-script">
          Together, let&rsquo;s build a healthier tomorrow.
        </p>
      </div>

      {/* ---------- 4 CARDS ---------- */}
      <div className="thanks-cards">
        {CARDS.map((c) => (
          <figure className="thanks-card" key={c.label}>
            <img src={c.image} alt={c.label} />
            <figcaption>{c.label}</figcaption>
          </figure>
        ))}
      </div>

      {/* ---------- PILLAR STRIP ---------- */}
      <div className="thanks-strip">
        {PILLARS.map((p, i) => (
          <div className="thanks-pillar" key={p.label}>
            {p.icon}
            <span>{p.label}</span>
            {i < PILLARS.length - 1 && <i className="pillar-sep" />}
          </div>
        ))}
      </div>

    </section>
  );
}

export default StoryThanks;
