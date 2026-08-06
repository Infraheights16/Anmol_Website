import "../styles/Features.css";

function Features() {
  const features = [
    {
      icon: (
        <svg viewBox="0 0 64 64" className="feature-svg">
          <path
            d="M32 6C32 6 14 28 14 41a18 18 0 0 0 36 0C50 28 32 6 32 6Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
          />
          <path
            d="M23 42c2 6 7 9 13 9"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      ),
      title: "FARM FRESH",
      subtitle: "EVERY MORNING",
    },
    {
      icon: (
        <svg viewBox="0 0 64 64" className="feature-svg">
          <path
            d="M12 48C28 46 42 34 47 15"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M25 42C20 34 21 27 27 21"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M34 34C30 25 33 18 40 13"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      ),
      title: "NATURAL FEED",
      subtitle: "NO HARMFUL ADDITIVES",
    },
    {
      icon: (
        <svg viewBox="0 0 64 64" className="feature-svg">
          <ellipse
            cx="25"
            cy="34"
            rx="12"
            ry="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
          />
          <ellipse
            cx="39"
            cy="30"
            rx="12"
            ry="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
          />
        </svg>
      ),
      title: "100% BROWN EGGS",
      subtitle: "RICH & NUTRITIOUS",
    },
    {
      icon: (
        <svg viewBox="0 0 64 64" className="feature-svg">
          <circle
            cx="32"
            cy="32"
            r="23"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
          />
          <path
            d="M20 32l8 8 17-18"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
      title: "QUALITY CHECKED",
      subtitle: "AT EVERY STEP",
    },
    {
      icon: (
        <svg viewBox="0 0 64 64" className="feature-svg">
          <path
            d="M8 18h32v27H8z"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
          />
          <path
            d="M40 28h10l7 9v8H40z"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
          />
          <circle
            cx="19"
            cy="48"
            r="5"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
          />
          <circle
            cx="48"
            cy="48"
            r="5"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
          />
        </svg>
      ),
      title: "DELIVERED FRESH",
      subtitle: "WITHIN 24 HOURS",
    },
    {
      icon: (
        <svg viewBox="0 0 64 64" className="feature-svg">
          <path
            d="M32 7l7 5 9 1 2 9 6 7-6 7-2 9-9 1-7 5-7-5-9-1-2-9-6-7 6-7 2-9 9-1 7-5Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M22 32l7 7 14-15"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
      title: "10+ YEARS",
      subtitle: "OF TRUST",
    },
  ];

  return (
    <section className="features-section">
      <div className="features-container">
        {features.map((feature, index) => (
          <div className="feature-item" key={index}>
            <div className="feature-icon">
              {feature.icon}
            </div>

            <div className="feature-text">
              <div className="feature-title">{feature.title}</div>
              <div className="feature-subtitle">{feature.subtitle}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Features;