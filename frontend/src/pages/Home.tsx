import Hero from "../components/Hero";
import Features from "../components/Features";
import FarmStory from "../components/FarmStory";
import FarmJourney from "../components/FarmJourney";
import Testimonials from "../components/Testimonials";
import Footer from "../components/Footer";

/* Sections from the client's mobile design. They are rendered only below
   900px for now (see .home-mobile-only in Home.css) because the desktop
   homepage uses a three-screen snap model that these would break. When the
   client confirms whether desktop gets the same content, the wrapper comes
   off and the snap model is retired. */
import HomeBenefits from "../components/HomeBenefits";
import YolkBanner from "../components/YolkBanner";
import HomeStats from "../components/HomeStats";
import PickYourPack from "../components/PickYourPack";
import ScanTrace from "../components/ScanTrace";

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

          <div className="home-mobile-only">
            <HomeBenefits />
          </div>

          <FarmJourney />
        </section>

        <div className="home-mobile-only">
          <YolkBanner />
          <HomeStats />
          <PickYourPack />
          <ScanTrace />
        </div>

        <section className="third-screen">
          <Testimonials />
          <Footer />
        </section>
      </main>
    </>
  );
}

export default Home;
