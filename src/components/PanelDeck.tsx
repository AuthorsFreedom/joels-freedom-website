import { useCallback, useEffect, useRef, useState } from "react";
import PersistentChrome, { type PanelMeta } from "./PersistentChrome";
import StartPanel from "./panels/StartPanel";
import AboutPanel from "./panels/AboutPanel";
import StoriesPanel from "./panels/StoriesPanel";
import BooksPanel from "./panels/BooksPanel";
import CodexPanel from "./panels/CodexPanel";

const PANELS: PanelMeta[] = [
  { id: "start", label: "Start", theme: "light" },
  { id: "about", label: "About", theme: "dark" },
  { id: "stories", label: "Short Stories", theme: "dark" },
  { id: "books", label: "Books", theme: "light" },
  { id: "codex", label: "The Codex", theme: "dark" },
];

const MAX_PROGRESS = PANELS.length - 1;

function clamp(val: number, min: number, max: number) {
  return Math.min(Math.max(val, min), max);
}

export default function PanelDeck() {
  const [progress, setProgress] = useState(0);
  const targetRef = useRef(0);
  const currentRef = useRef(0);
  const snapTimerRef = useRef<number | null>(null);
  const touchStartRef = useRef<{
    x: number;
    y: number;
    progress: number;
  } | null>(null);

  const scheduleSnap = useCallback(() => {
    if (snapTimerRef.current) window.clearTimeout(snapTimerRef.current);
    snapTimerRef.current = window.setTimeout(() => {
      targetRef.current = Math.round(targetRef.current);
    }, 180);
  }, []);

  const goToPanel = useCallback((index: number) => {
    if (snapTimerRef.current) window.clearTimeout(snapTimerRef.current);
    const next = clamp(index, 0, MAX_PROGRESS);
    targetRef.current = next;
    const panel = PANELS[next];
    if (panel) {
      window.history.replaceState(null, "", `#${panel.id}`);
    }
  }, []);

  // Read initial hash (e.g. returning from /codex via /#codex)
  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    const idx = PANELS.findIndex((p) => p.id === hash);
    if (idx > 0) {
      targetRef.current = idx;
      currentRef.current = idx;
      setProgress(idx);
    }
  }, []);

  // Animation loop for silky Venus-style momentum & snap
  useEffect(() => {
    let rafId = 0;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const tick = () => {
      const diff = targetRef.current - currentRef.current;
      if (reducedMotion) {
        currentRef.current = targetRef.current;
      } else if (Math.abs(diff) > 0.0005) {
        currentRef.current += diff * 0.12;
      } else {
        currentRef.current = targetRef.current;
      }
      setProgress(currentRef.current);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Wheel & Keyboard listeners
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      targetRef.current = clamp(
        targetRef.current + delta * 0.0014,
        0,
        MAX_PROGRESS,
      );
      scheduleSnap();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "ArrowRight" ||
        e.key === "ArrowDown" ||
        e.key === "PageDown"
      ) {
        e.preventDefault();
        goToPanel(Math.round(targetRef.current) + 1);
      } else if (
        e.key === "ArrowLeft" ||
        e.key === "ArrowUp" ||
        e.key === "PageUp"
      ) {
        e.preventDefault();
        goToPanel(Math.round(targetRef.current) - 1);
      } else if (e.key === "Home") {
        e.preventDefault();
        goToPanel(0);
      } else if (e.key === "End") {
        e.preventDefault();
        goToPanel(MAX_PROGRESS);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [goToPanel, scheduleSnap]);

  // Touch swipe support (horizontal or vertical swipe drives sideways reveal)
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (snapTimerRef.current) window.clearTimeout(snapTimerRef.current);
    touchStartRef.current = {
      x: t.clientX,
      y: t.clientY,
      progress: targetRef.current,
    };
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const t = e.touches[0];
    const dx = touchStartRef.current.x - t.clientX;
    const dy = touchStartRef.current.y - t.clientY;
    const primaryDelta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    targetRef.current = clamp(
      touchStartRef.current.progress +
        primaryDelta / (window.innerWidth * 0.75),
      0,
      MAX_PROGRESS,
    );
  };

  const onTouchEnd = () => {
    touchStartRef.current = null;
    targetRef.current = Math.round(targetRef.current);
  };

  // Switch fixed chrome theme once an incoming panel covers > 55% of viewport
  const activeIndex = clamp(Math.floor(progress + 0.45), 0, MAX_PROGRESS);

  const panelComponents = [
    <StartPanel key="start" />,
    <AboutPanel key="about" />,
    <StoriesPanel key="stories" />,
    <BooksPanel key="books" />,
    <CodexPanel key="codex" />,
  ];

  return (
    <main
      className="panel-stage"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {panelComponents.map((panelEl, idx) => {
        // Panel 0 stays pinned; panels 1..4 slide in from 100% -> 0% over the previous panel
        const reveal = idx === 0 ? 1 : clamp(progress - (idx - 1), 0, 1);
        const translateX = (1 - reveal) * 100;

        return (
          <div
            key={PANELS[idx].id}
            className="panel-layer"
            style={{
              zIndex: idx + 1,
              transform: `translate3d(${translateX}%, 0, 0)`,
            }}
            aria-hidden={Math.abs(idx - activeIndex) > 1}
          >
            {panelEl}
          </div>
        );
      })}

      <PersistentChrome
        panels={PANELS}
        activeIndex={activeIndex}
        onSelectPanel={goToPanel}
        onNextPanel={() => goToPanel(activeIndex + 1)}
      />
    </main>
  );
}
