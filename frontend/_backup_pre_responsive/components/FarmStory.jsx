import "../styles/FarmStory.css";
import FarmImage from "../assets/Farm Image.png"
function FarmStory() {
  return (
    <section className="farm-story-section">

      <div className="farm-story-content">

        {/* LEFT SIDE */}
        <div className="farm-story-text">

          <h2>
            FROM OUR FARM
            <br />
            TO YOUR FAMILY
          </h2>

          <p>
            At Anmol, we don't just produce eggs.
            <br />
            We care for our birds like family and
            <br />
            bring you nature's most perfect food
            <br />
            with honesty, care and responsibility.
          </p>

          <p className="farm-signature">
            I don't care
          </p>

          <p className="farm-founder">
            Founder, Anmol Eggs
          </p>

          <button className="farm-story-button">
            OUR STORY →
          </button>

        </div>


        {/* RIGHT SIDE */}
        <div className="farm-story-media">

          <img
            src={FarmImage}
            alt="Anmol farm"
          />

          {/* <button className="farm-play-button">
            ▶
          </button> */}

        </div>

      </div>

    </section>
  );
}

export default FarmStory;