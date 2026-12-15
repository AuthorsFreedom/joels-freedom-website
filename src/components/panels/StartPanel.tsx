export default function StartPanel() {
  return (
    <section className="panel-inner panel-start" aria-label="Start">
      <div className="start-content">
        <div className="start-top-row">
          {/* Red diagonal arrow matching the Start mockup */}
          <svg
            className="start-red-arrow"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M4 4L26 26M26 26V10M26 26H10"
              stroke="#D74242"
              strokeWidth="5"
              strokeLinecap="square"
            />
          </svg>
          <h1 className="start-word-joel">JOEL&apos;S</h1>
        </div>

        <div className="start-bottom-row">
          <span className="start-tagline">STORIES OF QUIET</span>
          <span className="start-word-freedom">FREEDOM</span>
          <span className="start-tagline">AND DISTANT HORIZONS.</span>
        </div>
      </div>
    </section>
  );
}
