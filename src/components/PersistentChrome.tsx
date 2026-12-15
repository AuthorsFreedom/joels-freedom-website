import { useState } from "react";

export interface PanelMeta {
  id: string;
  label: string;
  theme: "light" | "dark";
}

interface PersistentChromeProps {
  panels: PanelMeta[];
  activeIndex: number;
  onSelectPanel: (index: number) => void;
  onNextPanel: () => void;
}

export default function PersistentChrome({
  panels,
  activeIndex,
  onSelectPanel,
  onNextPanel,
}: PersistentChromeProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const currentPanel = panels[activeIndex] ?? panels[0];
  const isLast = activeIndex >= panels.length - 1;

  const handleNavigate = (idx: number) => {
    setMenuOpen(false);
    onSelectPanel(idx);
  };

  return (
    <>
      <div className="chrome-overlay" data-theme={currentPanel.theme}>
        {/* Stationary vertical hairline */}
        <div className="chrome-vline" aria-hidden="true" />

        {/* Red Swallowtail Banner with Lime Crest (Menu Trigger) */}
        <button
          type="button"
          className="chrome-ribbon-trigger"
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <svg
            width="100%"
            height="100%"
            viewBox="0 0 88 38"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {/* Swallowtail ribbon */}
            <path d="M0 0H88L74 19L88 38H0V0Z" fill="#D74242" />
            {/* Geometric crest icon in #DCFB52 */}
            <path
              d="M36 10L40 16H48L52 10L54 20L44 29L34 20L36 10Z"
              stroke="#DCFB52"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M38.5 18.5L44 24.5L49.5 18.5"
              stroke="#DCFB52"
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {/* Stationary line-based panel indicators */}
        <nav className="chrome-step-track" aria-label="Section indicators">
          {panels.map((panel, idx) => (
            <button
              key={panel.id}
              type="button"
              className={`chrome-step-btn ${idx === activeIndex ? "is-active" : ""}`}
              aria-label={`Go to ${panel.label}`}
              aria-current={idx === activeIndex ? "step" : undefined}
              onClick={() => onSelectPanel(idx)}
            >
              <span className="chrome-step-line" />
            </button>
          ))}
        </nav>

        {/* Stationary bottom hairline + SCROLL trigger */}
        <div className="chrome-hline-wrap">
          <div className="chrome-hline" aria-hidden="true" />
          <button
            type="button"
            className="chrome-scroll-label"
            onClick={() => (isLast ? onSelectPanel(0) : onNextPanel())}
          >
            {isLast ? "START" : "SCROLL"}
          </button>
        </div>

        {/* Stationary Footer */}
        <footer className="chrome-footer">
          <a href="/datenschutz">Datenschutz</a>
          <span className="chrome-footer-sep">/</span>
          <a href="/impressum">Impressum</a>
        </footer>
      </div>

      {/* Full-screen Menu Overlay */}
      {menuOpen && (
        <div
          className="nav-drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
        >
          <button
            type="button"
            className="nav-drawer-close"
            onClick={() => setMenuOpen(false)}
          >
            Close
          </button>

          <ul className="nav-drawer-list">
            {panels.map((panel, idx) => (
              <li key={panel.id} className="nav-drawer-item">
                <span className="nav-drawer-num">0{idx + 1}</span>
                <button
                  type="button"
                  className={`nav-drawer-link ${
                    idx === activeIndex ? "is-active" : ""
                  }`}
                  onClick={() => handleNavigate(idx)}
                >
                  {panel.label}
                </button>
              </li>
            ))}
            <li className="nav-drawer-item" style={{ marginTop: "1.5rem" }}>
              <span className="nav-drawer-num">—</span>
              <a href="/stories" className="nav-drawer-link">
                All Stories
              </a>
            </li>
            <li className="nav-drawer-item">
              <span className="nav-drawer-num">—</span>
              <a href="/codex" className="nav-drawer-link">
                Enter Codex
              </a>
            </li>
          </ul>
        </div>
      )}
    </>
  );
}
