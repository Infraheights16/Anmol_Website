import "../styles/StoryJourney.css";

function StoryJourney() {
  const journey = [
    {
      year: "2014",
      title: "Started with a vision",
      description: "of fresh, healthy and honest eggs.",
      icon: (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M8 30L32 10L56 30" />
          <path d="M13 27V54H51V27" />
          <path d="M25 54V38H39V54" />
          <path d="M20 31H25" />
          <path d="M39 31H44" />
        </svg>
      ),
    },

    {
      year: "2016",
      title: "Expanded our farm",
      description: "with better care, better facilities.",
      icon: (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20 45C14 40 13 31 17 25C21 19 28 18 34 22C40 26 42 34 39 40C36 46 27 49 20 45Z" />
          <path d="M34 22C38 19 42 20 45 23" />
          <path d="M45 23L49 20" />
          <path d="M45 23L50 25" />
          <circle cx="34" cy="28" r="1.5" fill="currentColor" />
          <path d="M18 45L15 51" />
          <path d="M27 47L27 53" />
        </svg>
      ),
    },

    {
      year: "2018",
      title: "Adopted ethical farming",
      description: "practices for healthier hens and a better environment.",
      icon: (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M31 53C24 43 22 32 28 22C34 13 43 11 50 10C49 20 47 30 40 36C35 40 31 40 31 40" />
          <path d="M31 53C37 42 42 35 49 29" />
          <path d="M31 45C25 39 18 36 13 37C14 44 19 50 27 52" />
        </svg>
      ),
    },

    {
      year: "2021",
      title: "Became a trusted",
      description: "choice for thousands of happy families.",
      icon: (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="23" cy="22" r="7" />
          <circle cx="43" cy="22" r="7" />
          <path d="M10 50C10 40 15 34 23 34C31 34 36 40 36 50" />
          <path d="M28 50C28 40 34 34 43 34C51 34 56 40 56 50" />
        </svg>
      ),
    },

    {
      year: "Today",
      title: "Continuing our promise",
      description: "of quality, purity and responsibility.",
      icon: (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M32 8C25 16 18 25 18 36C18 46 24 54 32 54C40 54 46 46 46 36C46 25 39 16 32 8Z" />
        </svg>
      ),
    },
  ];

  return (
    <section className="story-journey">
      <div className="journey-heading">
        <h2>OUR JOURNEY</h2>

        <div className="journey-decoration">
          <span></span>
          <span>✦</span>
          <span></span>
        </div>
      </div>

      <div className="journey-items">
        {/* The dashed connector lives INSIDE the row of milestones, so it can
            be placed relative to the circles (see StoryJourney.css). */}
        <div className="journey-line" aria-hidden="true"></div>

        {journey.map((item) => (
          <div className="journey-item" key={item.year}>
            <div className="journey-icon">{item.icon}</div>

            <h3>{item.year}</h3>

            <p>
              {item.title}
              <br />
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default StoryJourney;