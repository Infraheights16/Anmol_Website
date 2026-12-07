import YolkHero from "../components/YolkHero";
import YolkAnatomy from "../components/YolkAnatomy";
import YolkQuality from "../components/YolkQuality";
import Footer from "../components/Footer";
import "../styles/YolkReport.css";

function YolkReport() {
  return (
    <div className="yolk-page">

      {/* SCREEN 1 */}
      <section className="yolk-first-screen">
        <YolkHero />
      </section>

      {/* SCREEN 2 */}
      <section className="yolk-second-screen">
        <YolkAnatomy />
      </section>

      {/* SCREEN 3 */}
      <section className="yolk-third-screen">
        <YolkQuality />
        <Footer />
      </section>

    </div>
  );
}

export default YolkReport;
