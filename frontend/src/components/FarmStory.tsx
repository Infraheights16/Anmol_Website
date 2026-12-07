import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/FarmStory.css";
import FarmImage from "../assets/Farm Image.webp";
import { FARM_VIDEO_SRC } from "../config/media";

function FarmStory() {
  const navigate = useNavigate();
  const [videoOpen, setVideoOpen] = useState(false);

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
            Mr. Khichi
          </p>

          <p className="farm-founder">
            Founder, Anmol Eggs
          </p>

          <button type="button" className="farm-story-button" onClick={() => navigate("/our-story")}>
            OUR STORY →
          </button>

        </div>


        {/* RIGHT SIDE */}
        <div className="farm-story-media">

          <img
            src={FarmImage}
            alt="Anmol farm"
          />

          {/* Shown only once a video is set in config/media.js */}
          {FARM_VIDEO_SRC && (
            <button
              type="button"
              className="farm-play-button"
              aria-label="Play the Anmol farm video"
              onClick={() => setVideoOpen(true)}
            >
              <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
                <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
              </svg>
            </button>
          )}

        </div>

      </div>

      {videoOpen && FARM_VIDEO_SRC && <VideoModal src={FARM_VIDEO_SRC} poster={FarmImage} onClose={() => setVideoOpen(false)} />}

    </section>
  );
}

// Full-screen pop-up that plays the video. Closes with ×, Esc, or a click
// outside the video.
interface VideoModalProps {
  src: string;
  poster: string;
  onClose: () => void;
}

function VideoModal({ src, poster, onClose }: VideoModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="farm-video-backdrop" role="dialog" aria-modal="true" aria-label="Anmol farm video" onClick={onClose}>
      <div className="farm-video-box" onClick={(e) => e.stopPropagation()}>
        <button ref={closeRef} type="button" className="farm-video-close" aria-label="Close video" onClick={onClose}>
          ×
        </button>
        {/* playsInline: on iPhones, play inside the page instead of forcing full screen */}
        <video src={src} poster={poster} controls autoPlay playsInline preload="metadata" />
      </div>
    </div>
  );
}

export default FarmStory;
