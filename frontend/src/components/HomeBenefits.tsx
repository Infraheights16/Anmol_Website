import "../styles/HomeBenefits.css";
import basket from "../assets/OurProductFooter.webp";

const IconLeaf = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20 3C12 3 5 6.5 5 13a6 6 0 0 0 6 6c6.5 0 9-8 9-16Z" />
    <path d="M4 21c2.6-4.6 6.4-8.4 11.5-11" />
  </svg>
);

const IconGrain = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 21V9" />
    <path d="M12 13c-3.4 0-5-1.8-5-5 3.4 0 5 1.8 5 5Z" />
    <path d="M12 13c3.4 0 5-1.8 5-5-3.4 0-5 1.8-5 5Z" />
    <path d="M12 8c-2.6 0-4-1.4-4-4 2.6 0 4 1.4 4 4Z" />
    <path d="M12 8c2.6 0 4-1.4 4-4-2.6 0-4 1.4-4 4Z" />
  </svg>
);

const IconCheck = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M8.2 12.3 11 15l5-5.5" />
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

const IconHands = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 19.5S5.5 15.4 5.5 10.8A3.6 3.6 0 0 1 12 8.6a3.6 3.6 0 0 1 6.5 2.2c0 4.6-6.5 8.7-6.5 8.7Z" />
    <path d="M3 21c1.4-1.8 3-3 5-3.7M21 21c-1.4-1.8-3-3-5-3.7" />
  </svg>
);

const BENEFITS = [
  { icon: <IconLeaf />,  title: "FARM FRESH",             body: "Laid by healthy & happy hens" },
  { icon: <IconGrain />, title: "NATURAL & BALANCED FEED", body: "No antibiotics. No hormones." },
  { icon: <IconCheck />, title: "QUALITY ASSURED",         body: "Checked at every step" },
  { icon: <IconTruck />, title: "DELIVERED FRESH",         body: "Right from our farm to your home" },
  { icon: <IconHands />, title: "SUSTAINABLE & RESPONSIBLE", body: "Care for hens. Care for nature." },
];

function HomeBenefits() {
  return (
    <section className="home-benefits">
      <ul className="hb-list">
        {BENEFITS.map((b) => (
          <li key={b.title}>
            <span className="hb-icon">{b.icon}</span>

            <span className="hb-text">
              <strong>{b.title}</strong>
              <span>{b.body}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="hb-photo">
        <img src={basket} alt="Basket of fresh Anmol eggs" />
      </div>
    </section>
  );
}

export default HomeBenefits;
