import "../styles/Testimonials.css";
import { RATING, TESTIMONIALS } from "../data/testimonials";
import nestImage from "../assets/EggPic.webp";

const Stars = ({ count }: { count: number }) => (
  <span className="tm-stars" aria-label={`${count} out of 5 stars`}>
    {Array.from({ length: count }, (_, i) => (
      <svg key={i} viewBox="0 0 24 24" aria-hidden="true">
        <path d="m12 2.6 2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.1-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9Z" />
      </svg>
    ))}
  </span>
);

function Testimonials() {
  return (
    <section className="testimonials-section">
      <img className="tm-photo" src={nestImage} alt="" aria-hidden="true" />

      <div className="tm-inner">

        {/* ---------- RATING SUMMARY ---------- */}
        <div className="tm-summary">
          <h2>LOVED BY THOUSANDS OF FAMILIES</h2>

          <div className="tm-score">
            <span className="tm-score-value">
              {RATING.score}
              <span className="tm-score-out">/{RATING.outOf}</span>
            </span>

            <Stars count={5} />
          </div>

          <p className="tm-basedon">Based on {RATING.basedOn}</p>
        </div>

        {/* ---------- CARDS ---------- */}
        <ul className="tm-cards">
          {TESTIMONIALS.map((t) => (
            <li className="tm-card" key={t.id}>
              <div className="tm-card-head">
                <span className="tm-avatar" aria-hidden="true">
                  {t.initials}
                </span>

                <Stars count={t.stars} />
              </div>

              <blockquote className="tm-quote">
                &ldquo;{t.quote}&rdquo;
              </blockquote>

              <cite className="tm-attrib">
                &mdash; {t.name}, {t.place}
              </cite>
            </li>
          ))}
        </ul>

      </div>
    </section>
  );
}

export default Testimonials;
