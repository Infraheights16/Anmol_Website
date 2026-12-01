import "../styles/FarmStory.css";
import FarmImage from "../assets/Farm Image.webp"
function FarmStory() {
  return (
    <section className="farm-story-section">

      <div className="farm-story-content">

        {/* LEFT SIDE */}
        <div className="farm-story-text">

          {/* Line breaks come from CSS (.fs-line / .fs-copy-line are
              display:block) rather than hard <br /> tags. Desktop looks
              identical; on phones the body copy reflows to the screen
              width instead of breaking at desktop line endings. */}
          <h2>
            <span className="fs-line">FROM OUR FARM</span>
            <span className="fs-line">TO YOUR FAMILY</span>
          </h2>

          <p className="farm-story-copy">
            <span className="fs-copy-line">At Anmol, we don&apos;t just produce eggs.</span>
            <span className="fs-copy-line">We care for our birds like family and</span>
            <span className="fs-copy-line">bring you nature&apos;s most perfect food</span>
            <span className="fs-copy-line">with honesty, care and responsibility.</span>
          </p>

          <p className="farm-signature">
            I don&apos;t care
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
