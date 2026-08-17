import farmImage from "../assets/OurStoryFarmhouse2.png";
import "../styles/StoryHero.css";

function StoryHero() {
  return (
    <section className="story-hero">

      {/* Full width image */}
      <img
        src={farmImage}
        alt="Family at Anmol Egg Farm"
        className="story-hero-image"
      />

      {/* Text placed ON TOP of the image */}
      <div className="story-overlay">

        <p className="story-subtitle">
          Our Story

          <svg
            className="story-leaf"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M21 3C13 3 5 6 5 13C5 17 8 20 12 20C19 20 21 12 21 3Z"
              fill="currentColor"
            />

            <path
              d="M4 21C7 16 11 12 17 9"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </p>

        <h1>
          FROM OUR FARM,
          <br />
          <span>TO YOUR FAMILY.</span>
        </h1>

        <p className="story-description">
          Anmol Egg was born from a simple belief — that every family
          deserves eggs that are pure, nutritious and ethically produced.
        </p>

        <p className="story-description">
          What began in 2014 as a small family farm with a handful of hens
          has grown into a promise we keep every single day.
        </p>

      </div>

    </section>
  );
}

export default StoryHero;