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

const MAX_INDEX = PANELS.length - 1;

function clamp(val: number, min: number, max: number) {
  return Math.min(Math.max(val, min), max);
}

function normalizeWheelDelta(delta: number, deltaMode: number): number {
  if (deltaMode === 1) return delta * 16;
  if (deltaMode === 2) return delta * window.innerHeight;
  return delta;
}

function canElementScrollY(el: Element | null, deltaY: number): boolean {
  let node: Element | null = el;
  while (node && node !== document.body) {
    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    if (
      (overflowY === "auto" || overflowY === "scroll") &&
      node.scrollHeight > node.clientHeight + 1
    ) {
      if (
        deltaY > 0 &&
        node.scrollTop + node.clientHeight < node.scrollHeight - 1
      ) {
        return true;
      }
      if (deltaY < 0 && node.scrollTop > 1) {
        return true;
      }
    }
    node = node.parentElement;
  }
  return false;
}

/**
 * Calculates how much a panel has slid into view (0 to 1).
 * Features a rest plateau around each panel so it stays fully
 * in view before the next panel starts sliding in.
 */
function getPanelReveal(idx: number, progress: number): number {
  if (idx === 0) return 1;

  // 0.20 plateau on entry and exit -> 40% of the scroll space is spent resting in full view
  const startTransition = idx - 1 + 0.2;
  const endTransition = idx - 0.2;

  if (progress <= startTransition) return 0;
  if (progress >= endTransition) return 1;

  const t = (progress - startTransition) / (endTransition - startTransition);
  // Smoothstep easing so the panel glides in and lands softly
  return t * t * (3 - 2 * t);
}

export default function PanelDeck() {
  const [progress, setProgress] = useState(0);
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const committedProgressRef = useRef(0);
  const hasSyncedInitialHashRef = useRef(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const goToPanel = useCallback((index: number) => {
    targetProgressRef.current = clamp(index, 0, MAX_INDEX);
  }, []);

  // Sync initial hash and listen for hashchange (e.g. #stories, #codex, browser back/forward)
  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash.replace("#", "");
      const idx = PANELS.findIndex((p) => p.id === hash);
      if (idx >= 0) {
        targetProgressRef.current = idx;
        currentProgressRef.current = idx;
        committedProgressRef.current = idx;
        setProgress(idx);
      }
    };

    applyHash();
    hasSyncedInitialHashRef.current = true;

    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  // Smooth animation loop (natural 60fps/120fps tracking without jerky snaps)
  useEffect(() => {
    let rafId = 0;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const tick = () => {
      const diff = targetProgressRef.current - currentProgressRef.current;
      if (motionQuery.matches || Math.abs(diff) < 0.0008) {
        currentProgressRef.current = targetProgressRef.current;
      } else {
        currentProgressRef.current += diff * 0.12;
      }

      if (
        Math.abs(currentProgressRef.current - committedProgressRef.current) >
        0.0001
      ) {
        committedProgressRef.current = currentProgressRef.current;
        setProgress(currentProgressRef.current);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Wheel, touch, and keyboard listeners
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    let touchStartX = 0;
    let touchStartY = 0;
    let lastTouchX = 0;
    let lastTouchY = 0;
    let touchAxis: "x" | "y" | null = null;

    const handleWheel = (e: WheelEvent) => {
      if (
        e.target instanceof Element &&
        e.target.closest(".nav-drawer-backdrop")
      ) {
        return;
      }

      const dx = normalizeWheelDelta(e.deltaX, e.deltaMode);
      const dy = normalizeWheelDelta(e.deltaY, e.deltaMode);
      const useHorizontal = Math.abs(dx) > Math.abs(dy);
      const primaryDelta = useHorizontal ? dx : dy;

      if (primaryDelta === 0) return;

      if (
        !useHorizontal &&
        e.target instanceof Element &&
        canElementScrollY(e.target, dy)
      ) {
        return;
      }

      e.preventDefault();

      // Fluid, natural distance per panel: 2-3 mouse wheel notches or a light trackpad glide
      const distancePerPanel = Math.max(
        300,
        Math.min(window.innerHeight * 0.5, 420),
      );
      const step = primaryDelta / distancePerPanel;
      targetProgressRef.current = clamp(
        targetProgressRef.current + step,
        0,
        MAX_INDEX,
      );
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      touchStartX = t.clientX;
      touchStartY = t.clientY;
      lastTouchX = t.clientX;
      lastTouchY = t.clientY;
      touchAxis = null;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      if (
        e.target instanceof Element &&
        e.target.closest(".nav-drawer-backdrop")
      ) {
        return;
      }

      const t = e.touches[0];
      const totalDx = touchStartX - t.clientX;
      const totalDy = touchStartY - t.clientY;

      if (!touchAxis && (Math.abs(totalDx) > 6 || Math.abs(totalDy) > 6)) {
        touchAxis = Math.abs(totalDx) >= Math.abs(totalDy) ? "x" : "y";
      }

      const dx = lastTouchX - t.clientX;
      const dy = lastTouchY - t.clientY;
      lastTouchX = t.clientX;
      lastTouchY = t.clientY;

      if (
        touchAxis === "y" &&
        e.target instanceof Element &&
        canElementScrollY(e.target, dy)
      ) {
        return;
      }

      const delta = touchAxis === "x" ? dx : dy;
      if (delta === 0) return;

      e.preventDefault();
      const distancePerPanel = 260;
      targetProgressRef.current = clamp(
        targetProgressRef.current + delta / distancePerPanel,
        0,
        MAX_INDEX,
      );
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target instanceof HTMLElement && e.target.isContentEditable)
      ) {
        return;
      }

      const current = Math.round(targetProgressRef.current);
      if (
        e.key === "ArrowDown" ||
        e.key === "ArrowRight" ||
        e.key === "PageDown" ||
        e.key === " "
      ) {
        e.preventDefault();
        goToPanel(current + 1);
      } else if (
        e.key === "ArrowUp" ||
        e.key === "ArrowLeft" ||
        e.key === "PageUp"
      ) {
        e.preventDefault();
        goToPanel(current - 1);
      } else if (e.key === "Home") {
        e.preventDefault();
        goToPanel(0);
      } else if (e.key === "End") {
        e.preventDefault();
        goToPanel(MAX_INDEX);
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    stageEl.addEventListener("touchstart", handleTouchStart, { passive: true });
    stageEl.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("wheel", handleWheel);
      stageEl.removeEventListener("touchstart", handleTouchStart);
      stageEl.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [goToPanel]);

  const activeIndex = clamp(Math.round(progress), 0, MAX_INDEX);

  useEffect(() => {
    if (!hasSyncedInitialHashRef.current) return;
    const panel = PANELS[activeIndex];
    if (panel && window.location.hash !== `#${panel.id}`) {
      window.history.replaceState(null, "", `#${panel.id}`);
    }
  }, [activeIndex]);

  const panelComponents = [
    <StartPanel key="start" />,
    <AboutPanel key="about" />,
    <StoriesPanel key="stories" />,
    <BooksPanel key="books" />,
    <CodexPanel key="codex" />,
  ];

  return (
    <div ref={stageRef} className="panel-scroll-container">
      <div className="panel-sticky-stage">
        <main className="panel-stage">
          {panelComponents.map((panelEl, idx) => {
            const reveal = getPanelReveal(idx, progress);
            const translateX = (1 - reveal) * 100;
            const isOffscreen = translateX >= 99.8;

            return (
              <div
                key={PANELS[idx].id}
                className={`panel-layer panel-layer-${PANELS[idx].id}`}
                style={{
                  zIndex: idx + 1,
                  transform: `translate3d(${translateX}%, 0, 0)`,
                  pointerEvents: isOffscreen ? "none" : "auto",
                }}
                aria-hidden={idx !== activeIndex}
              >
                {panelEl}
              </div>
            );
          })}

          <PersistentChrome
            panels={PANELS}
            activeIndex={activeIndex}
            onSelectPanel={goToPanel}
            onNextPanel={() => goToPanel(Math.min(activeIndex + 1, MAX_INDEX))}
          />
        </main>
      </div>
    </div>
  );
}
