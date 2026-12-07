import "../styles/YolkHero.css";
import yolkImage from "../assets/YolkReportEgg.webp";

function YolkHero() {
  return (
    <section className="yolk-hero">

      {/* The photo feathers its own left edge via a CSS mask, so it blends
          into the cream wherever the viewport places it. */}
      <div
        className="yolk-hero-art"
        style={{ backgroundImage: `url(${yolkImage})` }}
      />

      <div className="yolk-hero-copy">
        <h1>
          THE
          <br />
          YOLK REPORT
        </h1>

        <p className="yolk-hero-script">Crack open the truth.</p>

        <div className="yolk-rule">
          <span />
          <svg viewBox="0 0 24 24" className="yolk-rule-leaf">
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
          <span />
        </div>

        <p className="yolk-hero-text">
          Every Anmol Egg is packed
          <br />
          with nature&rsquo;s perfect nutrition.
          <br />
          Here&rsquo;s everything your yolk
          <br />
          tells you.
        </p>
      </div>

    </section>
  );
}

export default YolkHero;
