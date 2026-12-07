import "../styles/FarmJourney.css";

import Staff from "../assets/Staff.webp";
import EggImage from "../assets/Egg.webp";
import HennImage from "../assets/Henn.webp";
import DeliveryTruck from "../assets/DeliveryTruck.webp";
import Delivery from "../assets/Delivery.webp";
import FinalOml from "../assets/FinalOml.webp";

function FarmJourney() {
  const journeySteps = [
    {
      number: "01",
      title: "COLLECTION",
      description: "Collected fresh every morning at 5:30 AM",
      image: HennImage,
    },
    {
      number: "02",
      title: "INSPECTION",
      description: "Every egg is hand checked for quality",
      image: EggImage,
    },
    {
      number: "03",
      title: "PACKING",
      description: "Hygienically packed with care",
      image: Staff,
    },
    {
      number: "04",
      title: "DISPATCH",
      description: "Dispatched the same day",
      image: DeliveryTruck,
    },
    {
      number: "05",
      title: "DELIVERY",
      description: "Reaches you fresh & on time",
      image: Delivery,
    },
    {
      number: "06",
      title: "YOUR TABLE",
      description: "Nutritious & delicious every day",
      image: FinalOml,
    },
  ];

  return (
    <section className="farm-journey-section">

      {/* HEADING */}
      <div className="farm-journey-heading">

        <h2>
          OUR FARM TO TABLE JOURNEY
        </h2>

        <div className="journey-decoration">
          <span>✦</span>
        </div>

      </div>


      {/* JOURNEY CARDS */}
        <div className="farm-journey-steps">

        {journeySteps.map((step, index) => (
            <div className="journey-step" key={index}>

            <div className="journey-number">
                {step.number}
            </div>

            <h3>{step.title}</h3>

            <p>{step.description}</p>

            <div className="journey-image">
                <img
                src={step.image}
                alt={step.title}
                />
            </div>

            {index < journeySteps.length - 1 && (
                <div className="journey-arrow">
                →
                </div>
            )}

            </div>
        ))}

        </div>

    </section>
  );
}

export default FarmJourney;