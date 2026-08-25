import StoryHero from "../components/StoryHero";
import StoryJourney from "../components/StoryJourney";
import StoryFarm from "../components/StoryFarm";
import StoryThanks from "../components/StoryThanks";
import Footer from "../components/Footer";
import "../styles/OurStory.css";

function Story() {
  return (
    <div className="story-page">

      {/* SCREEN 1 */}
      <section className="story-first-screen">

        <StoryHero />

        <StoryJourney />

      </section>

      {/* SCREEN 2 */}
      <section className="story-second-screen">

        <StoryFarm />

      </section>

      {/* SCREEN 3 */}
      <section className="story-third-screen">

        <StoryThanks />

      </section>

      <Footer />

    </div>
  );
}

export default Story;
