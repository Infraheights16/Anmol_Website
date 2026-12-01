import "../styles/ScanTrace.css";
import qrCode from "../assets/anmol-qr.png";
import eggBasket from "../assets/EggPic.webp";

/* The four rows shown on the phone mock. These are illustrative of what a
   traced pack will show; real values need the backend (batch records per
   pack) before this can be a working traceability feature. */
const TRACE_ROWS = ["Farm Origin", "Batch No.", "Packing Date", "Quality Check"];

const Tick = () => (
  <svg viewBox="0 0 24 24" className="st-tick" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M8.4 12.2 11 14.8l4.6-5" />
  </svg>
);

function ScanTrace() {
  return (
    <section className="scan-trace">
      <img className="st-bg" src={eggBasket} alt="" aria-hidden="true" />

      <div className="st-inner">
        <div className="st-copy">
          <h2>SCAN. TRACE. TRUST.</h2>

          <p>
            Every pack of Anmol eggs can be traced back to our farm.
          </p>

          <div className="st-qr">
            <img src={qrCode} alt="QR code linking to Anmol egg traceability" />
          </div>
        </div>

        {/* Phone mock — drawn in CSS rather than shipped as an image, so it
            stays sharp at any density and weighs nothing. */}
        <div className="st-phone" aria-hidden="true">
          <div className="st-phone-notch" />

          <div className="st-phone-screen">
            <div className="st-phone-brand">
              <span className="st-phone-mark" />
              ANMOL
            </div>

            <ul className="st-rows">
              {TRACE_ROWS.map((r) => (
                <li key={r}>
                  <Tick />
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ScanTrace;
