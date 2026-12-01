import { useNavigate } from "react-router-dom";
import "../styles/YolkBanner.css";
import yolkImage from "../assets/YolkReportEgg.webp";

function YolkBanner() {
  const navigate = useNavigate();

  return (
    <section className="yolk-banner">
      <img className="yb-photo" src={yolkImage} alt="" aria-hidden="true" />

      <div className="yb-copy">
        <h2>
          <span>RICH YOLK</span>
          <span>STRONG SHELL</span>
          <span>NATURALLY BETTER.</span>
        </h2>

        <button
          type="button"
          className="yb-cta"
          onClick={() => navigate("/the-yolk-report")}
        >
          EXPLORE NOW
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M10 8.5l6 3.5-6 3.5Z" fill="currentColor" stroke="none" />
          </svg>
        </button>
      </div>
    </section>
  );
}

export default YolkBanner;
