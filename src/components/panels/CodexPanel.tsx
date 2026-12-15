export default function CodexPanel() {
  return (
    <section className="panel-inner panel-codex" aria-label="The Codex">
      {/* Subtle watermarked compass rose */}
      <svg
        className="codex-compass-bg"
        viewBox="0 0 600 600"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle
          cx="300"
          cy="300"
          r="270"
          stroke="#FFFFFF"
          strokeWidth="6"
          strokeDasharray="10 18"
        />
        <circle cx="300" cy="300" r="230" stroke="#FFFFFF" strokeWidth="3" />
        <circle cx="300" cy="300" r="145" stroke="#FFFFFF" strokeWidth="2" />
        <path
          d="M300 15L332 268L585 300L332 332L300 585L268 332L15 300L268 268L300 15Z"
          fill="#FFFFFF"
          fillOpacity="0.45"
        />
        <path
          d="M95 95L280 260L505 95L340 280L505 505L320 340L95 505L260 320L95 95Z"
          fill="#FFFFFF"
          fillOpacity="0.28"
        />
        <circle
          cx="300"
          cy="300"
          r="46"
          fill="#000000"
          stroke="#FFFFFF"
          strokeWidth="4"
        />
      </svg>

      <div className="codex-center">
        <a
          href="/codex"
          className="codex-title-link"
          aria-label="Open The Codex"
        >
          <span className="codex-c-wrap">
            <span>C</span>
            <span className="codex-the">THE</span>
          </span>
          <span>ODEX</span>
        </a>
      </div>

      <p className="codex-coming-soon">MORE COMING SOON</p>
    </section>
  );
}
