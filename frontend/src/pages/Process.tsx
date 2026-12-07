import Footer from "../components/Footer";
import "../styles/Process.css";

/* Step photos. These are the closest matches in the existing asset folder;
   the mock uses its own photography for each step (sunrise field, hens
   feeding, hand collecting, eggs on a tray, packing, hands holding a pack).
   Swap them here when the client sends the real set - nothing else changes. */
import stepFarm from "../assets/OurStoryFarmhouse.webp";
import stepHens from "../assets/HennYolk.webp";
import stepCollect from "../assets/Egg.webp";
import stepCheck from "../assets/3Eggs.webp";
import stepPack from "../assets/Staff.webp";
import stepDeliver from "../assets/Delivery.webp";
import closingBg from "../assets/FarmPic.webp";

/* ---------------------------- icons ---------------------------- */

const IconShelter = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 11 12 4.5 20 11v8.5H4Z" />
    <path d="M8 19.5v-5h8v5" />
  </svg>
);

const IconLeaf = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20 3C12 3 5 6.5 5 13a6 6 0 0 0 6 6c6.5 0 9-8 9-16Z" />
    <path d="M4 21c2.6-4.6 6.4-8.4 11.5-11" />
  </svg>
);

const IconEgg = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 3c-3.6 0-6.5 5.6-6.5 10a6.5 6.5 0 0 0 13 0C18.5 8.6 15.6 3 12 3Z" />
  </svg>
);

const IconShield = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2.8 4.5 6v6c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6Z" />
    <path d="m8.8 12 2.3 2.3 4.4-4.6" />
  </svg>
);

const IconBox = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 3 3.5 7.2v9.6L12 21l8.5-4.2V7.2Z" />
    <path d="M3.5 7.2 12 11.4l8.5-4.2M12 11.4V21" />
  </svg>
);

const IconTruck = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M2 17V6h12v11" />
    <path d="M14 9.5h4l3.5 4V17H14" />
    <circle cx="7" cy="18" r="1.9" />
    <circle cx="17.5" cy="18" r="1.9" />
  </svg>
);

/* The olive branch that flanks the heading. Leaves are one lens-shaped
   path repeated along the stem at alternating angles - cheaper to tune than
   six hand-drawn outlines, and it scales cleanly. */
const LEAF = "M0 0C8-8 24-6 32 0 24 6 8 8 0 0Z";

const Sprig = ({ flip = false }: { flip?: boolean }) => (
  <svg
    className={flip ? "pr-sprig pr-sprig-flip" : "pr-sprig"}
    viewBox="0 0 100 62"
    aria-hidden="true"
  >
    <path className="pr-sprig-stem" d="M93 56C73 51 44 35 16 12" />

    <g className="pr-sprig-leaves">
      <path d={LEAF} transform="translate(84 52) rotate(248)" />
      <path d={LEAF} transform="translate(80 50) rotate(168)" />
      <path d={LEAF} transform="translate(70 47) rotate(172)" />
      <path d={LEAF} transform="translate(57 40) rotate(246)" />
      <path d={LEAF} transform="translate(45 32) rotate(172)" />
      <path d={LEAF} transform="translate(33 24) rotate(246)" />
      <path d={LEAF} transform="translate(22 16) rotate(172)" />
      <path d={LEAF} transform="translate(15 11) rotate(212) scale(0.86)" />
    </g>
  </svg>
);

/* The small gold sprig that sits in the middle of the divider rules. */
const Flourish = () => (
  <svg className="pr-flourish" viewBox="0 0 26 14" aria-hidden="true">
    <path
      className="pr-flourish-stem"
      d="M2.5 11.5C7.5 11.5 10.5 8.5 11.5 4.5"
    />
    <path d="M12 4.5c3-2.2 7-1.4 10.5 0.8-3.4 2-7.3 1.7-10.5-0.8Z" />
    <path
      className="pr-flourish-alt"
      d="M10.8 6.2c1.2 3.2 4.3 5.3 8.2 5.3-1.9-3.2-5-5.3-8.2-5.3Z"
    />
  </svg>
);

/* ---------------------------- content ---------------------------- */

const STEPS = [
  {
    n: "01",
    icon: <IconShelter />,
    image: stepFarm,
    // A wide banner whose left half fades to white: show the family on the right.
    focus: "78% center",
    title: "RESPONSIBLE FARMING",
    body: "Our hens are raised in clean, safe and stress-free environments with plenty of space to roam.",
  },
  {
    n: "02",
    icon: <IconLeaf />,
    image: stepHens,
    title: "NATURAL NUTRITION",
    body: "We feed our hens a balanced, vegetarian diet made from the finest natural ingredients.",
  },
  {
    n: "03",
    icon: <IconEgg />,
    image: stepCollect,
    title: "FRESHLY COLLECTED",
    body: "Eggs are collected multiple times a day to ensure maximum freshness and quality.",
  },
  {
    n: "04",
    icon: <IconShield />,
    image: stepCheck,
    title: "QUALITY CHECKED",
    body: "Every egg goes through strict quality checks for cleanliness, strength and nutritional value.",
  },
  {
    n: "05",
    icon: <IconBox />,
    image: stepPack,
    title: "HYGIENIC PACKAGING",
    body: "Eggs are carefully packed using hygienic, eco-friendly materials to keep them safe and fresh.",
  },
  {
    n: "06",
    icon: <IconTruck />,
    image: stepDeliver,
    title: "DELIVERED WITH CARE",
    body: "From our farm to your home – delivered fresh, on time, every time.",
  },
];

/* ================================================================== */

function Process() {
  return (
    <main className="process-page">
      <div className="process-shell">

        {/* ---------------- HEADING ---------------- */}
        <header className="pr-head">
          <Sprig />

          <div className="pr-head-text">
            <h1>OUR PROCESS</h1>

            <span className="pr-rule" aria-hidden="true">
              <i />
              <b><Flourish /></b>
              <i />
            </span>

            <p>
              From our farm to your table &ndash; every step with care.
              <br />
              Because you deserve nothing but the best.
            </p>
          </div>

          <Sprig flip />
        </header>

        {/* ---------------- STEPS ---------------- */}
        <ol className="pr-steps">
          {STEPS.map((s) => (
            <li className="pr-step" key={s.n}>
              <span className="pr-num">{s.n}</span>

              <span className="pr-photo">
                <img src={s.image} alt="" aria-hidden="true" style={s.focus ? { objectPosition: s.focus } : undefined} />
              </span>

              <span className="pr-icon">{s.icon}</span>

              <span className="pr-copy">
                <strong>{s.title}</strong>
                <span>{s.body}</span>
              </span>

              {/* Decorative: the mock shows a chevron, but there is no detail
                  page for a step to open yet. */}
              <svg className="pr-chevron" viewBox="0 0 24 24" aria-hidden="true">
                {/* the shaft only shows on desktop, where this becomes the
                    arrow BETWEEN two cards rather than a row chevron */}
                <path className="pr-arrow-shaft" d="M4 12h8" />
                <path d="m11 7 5 5-5 5" />
              </svg>
            </li>
          ))}
        </ol>

        {/* The dashed arc: it leaves from under the first card, dips to the
            heart badge at its lowest point and rises again under the last
            card. Desktop only - on phones the wrapper collapses to just the
            heart, which is all the mobile mock shows. */}
        <div className="pr-curve-wrap">
          <svg
            className="pr-curve"
            viewBox="0 0 1000 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {/* vectorEffect keeps the stroke and the dashes an even weight
                even though preserveAspectRatio="none" stretches the box. */}
            <path
              vectorEffect="non-scaling-stroke"
              d="M85 2 C85 62, 300 79, 500 79 C700 79, 915 62, 915 2"
            />
          </svg>

          <span className="pr-heart" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M12 20.5S4 15.8 4 10.3A4.3 4.3 0 0 1 12 8a4.3 4.3 0 0 1 8 2.3c0 5.5-8 10.2-8 10.2Z" />
            </svg>
          </span>
        </div>

      </div>

      {/* ---------------- CLOSING BAND ---------------- */}
      <section className="pr-closing">
        <img className="pr-closing-bg" src={closingBg} alt="" aria-hidden="true" />

        <div className="pr-closing-card">
          <h2>
            Care in every step.{" "}
            <br className="pr-br" />
            Goodness in every egg.
          </h2>

          <span className="pr-rule pr-rule-sm" aria-hidden="true">
            <i />
            <b><Flourish /></b>
            <i />
          </span>

          <p>
            At Anmol Egg, our process is built on trust, transparency and a
            deep respect for nature and life.
          </p>

          <p className="pr-script">
            Aashirwad Apka, Zimmedari Hamari.{" "}
            <span className="pr-script-leaf" aria-hidden="true">&#127807;</span>
          </p>
        </div>
      </section>

      <Footer />
    </main>
  );
}

export default Process;
