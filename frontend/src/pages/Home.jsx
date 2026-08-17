import Hero from "../components/Hero";
import Features from "../components/Features";
import FarmStory from "../components/FarmStory";
import FarmJourney from "../components/FarmJourney";
import "../styles/Home.css";

function Home() {
  return (
    <>
      <main className="page-scroll">
        <section className="first-screen">
          <Hero />
          <Features />
        </section>

        <section className="second-screen">
          <FarmStory />
          <FarmJourney />
        </section>
      </main>
    </>
  );
}

export default Home; 