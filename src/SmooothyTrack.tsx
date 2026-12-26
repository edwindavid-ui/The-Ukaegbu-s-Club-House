import { useEffect, useRef, type ReactNode } from "react";
import Core from "smooothy";

/**
 * Smooothy-powered track for the home learning portals.
 * Uses the library's own momentum, touch-direction detection and snapping;
 * the component only owns the requestAnimationFrame lifecycle.
 */
export default function SmooothyTrack({ children }: { children: ReactNode }) {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = trackRef.current;
    if (!element || element.children.length < 2) return;

    const slider = new Core(element, {
      infinite: false,
      snap: true,
      variableWidth: false,
      lerpFactor: 0.18,
      dragSensitivity: 0.0045,
      snapStrength: 0.14,
      speedDecay: 0.86,
      bounceLimit: 0.35,
      scrollInput: false,
      virtualScroll: {
        mouseMultiplier: 0.5,
        touchMultiplier: 1.5,
        firefoxMultiplier: 30,
        useKeyboard: true,
        passive: true,
      },
    });

    let frame = 0;
    let active = true;
    const tick = () => {
      if (!active) return;
      slider.update();
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);

    return () => {
      active = false;
      window.cancelAnimationFrame(frame);
      slider.destroy();
    };
  }, []);

  return (
    <div className="lh-smooothy-viewport" aria-label="Explore learning destinations. Drag or swipe to move between cards.">
      <div className="lh-portal-grid lh-smooothy-track" ref={trackRef}>
        {children}
      </div>
    </div>
  );
}
