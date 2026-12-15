import { useState } from "react";
import { RECENT_STORIES } from "../../data/stories";

export default function StoriesPanel() {
  const [showOverview, setShowOverview] = useState(false);

  return (
    <section className="panel-inner panel-stories" aria-label="Short Stories">
      <div className="stories-center">
        <div className="stories-lockup">
          <h2 className="stories-word-top">SHORT</h2>
          <div className="stories-red-rule" aria-hidden="true" />
          <span className="stories-word-bottom" aria-hidden="true">
            STORIES
          </span>
        </div>
      </div>

      <div className="stories-bottom-bar">
        {showOverview && (
          <div
            className="stories-overview-tray"
            role="region"
            aria-label="Recent short stories"
          >
            {RECENT_STORIES.map((story) => (
              <a
                key={story.slug}
                href={`/stories#${story.slug}`}
                className="stories-overview-item"
              >
                <span className="stories-overview-index">{story.number}</span>
                <span>{story.title}</span>
              </a>
            ))}
            <a href="/stories" className="stories-overview-item">
              <span className="stories-overview-index">→</span>
              <span>Full Archive</span>
            </a>
          </div>
        )}

        <button
          type="button"
          className="stories-all-trigger"
          aria-expanded={showOverview}
          onClick={() => setShowOverview((prev) => !prev)}
        >
          <span>ALL STORIES</span>
          <span style={{ color: "#D74242" }}>{showOverview ? "−" : "+"}</span>
        </button>
      </div>
    </section>
  );
}
