import { useNavigate } from "react-router-dom";
import "../styles/Hero.css";
import heroBg from "../assets/New.jpeg";

function Hero() {
  const navigate = useNavigate();

  return (
    <section
      className="hero-container"
      style={{ backgroundImage: `url(${heroBg})` }}
    >
      <div className="hero-overlay"></div>

      <div className="hero-left">
        {/* Line breaks are CSS (.hero-title-line is display:block), not
            hard <br /> tags, so the headline can reflow on narrow screens
            while looking identical on desktop. */}
        <h1 className="hero-title">
          <span className="hero-title-line">HAR SUBEH,</span>
          <span className="hero-title-line highlight-text">KUCH ANMOL.</span>
        </h1>

        <p className="hero-tagline">
        <span className="tagline-lead">Farm Fresh Eggs.</span>

        <span className="script-font tagline-line">
            Aashirwad Apka, Zimmedari Hamari.

            <svg
            className="tagline-leaf"
            viewBox="0 0 80 50"
            aria-hidden="true"
            >
            <path
                d="M8 38
                C20 10, 48 4, 72 8
                C60 32, 37 45, 8 38Z"
                fill="currentColor"
            />

            <path
                d="M12 36 C30 28, 48 18, 68 10"
                fill="none"
                stroke="#f7f3eb"
                strokeWidth="2"
                strokeLinecap="round"
            />
            </svg>
        </span>
        </p>

        {/* <div className="hero-badges">
          <div className="badge-item">
            <span className="badge-icon">🧺</span>
            <span>FARM FRESH EGGS</span>
          </div>

          <div className="badge-item">
            <span className="badge-icon">💪</span>
            <span>HIGH IN PROTEIN</span>
          </div>

          <div className="badge-item">
            <span className="badge-icon">🌱</span>
            <span>NATURALLY NUTRITIOUS</span>
          </div>

          <div className="badge-item">
            <span className="badge-icon">📦</span>
            <span>HYGIENICALLY PACKED</span>
          </div>
        </div> */}

        <div className="hero-buttons">
          <button className="btn-primary" onClick={() => navigate("/our-products")}>
            SHOP EGGS →
          </button>
          <button className="btn-secondary" onClick={() => navigate("/our-story")}>
            EXPLORE OUR FARM →
          </button>
        </div>
      </div>
    </section>
  );
}

export default Hero;
