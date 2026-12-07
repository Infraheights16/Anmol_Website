import "../styles/YolkQuality.css";

/* PLACEHOLDER — this large panel still wants a real photograph; the
   OmletteYolk illustration below is only 217px and is used for the step. */
import dishImage from "../assets/FinalOml.webp";

/* Step illustrations supplied by the client. */
import hennStep from "../assets/HennYolk.webp";
import cornStep from "../assets/CornYolk.webp";
import yolkStep from "../assets/YolkYolk.webp";
import magnifyStep from "../assets/MagnifyYolk.webp";
import omletteStep from "../assets/OmletteYolk.webp";

const STEPS = [
  { image: hennStep,    alt: "Hen in the field",        title: "HAPPY HENS",    text: ["Raised with care", "and compassion."] },
  { image: cornStep,    alt: "Corn and grain feed",     title: "NATURAL FEED",  text: ["Wholesome nutrition", "for healthy hens."] },
  { image: yolkStep,    alt: "Fresh egg and yolk",      title: "FRESH EGGS",    text: ["Collected daily", "with care."] },
  { image: magnifyStep, alt: "Egg being inspected",     title: "QUALITY CHECK", text: ["Every egg is checked", "for freshness."] },
  { image: omletteStep, alt: "Egg served on toast",     title: "ON YOUR TABLE", text: ["Bringing nutrition", "to your family."] },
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
                <div className="yq-step-icon">
                  <img className="yq-step-img" src={s.image} alt={s.alt} />
                </div>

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
            GOODNESS YOU{" "}
            <br className="yq-br" />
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
