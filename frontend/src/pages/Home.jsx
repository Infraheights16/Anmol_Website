import Hero from "../components/Hero";
import Features from "../components/Features";
import FarmStory from "../components/FarmStory";
import FarmJourney from "../components/FarmJourney";
import Testimonials from "../components/Testimonials";
import Footer from "../components/Footer";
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

        <section className="third-screen">
          <Testimonials />
          <Footer />
        </section>
      </main>
    </>
  );
}

export default Home;
