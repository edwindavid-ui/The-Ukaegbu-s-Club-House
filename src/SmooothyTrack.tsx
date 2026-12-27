import { useEffect, useRef, type ReactNode } from "react";
import Core, { damp } from "smooothy";
import "./smooothy-mobile-fallback.css";

/**
 * Smooothy-powered, touch-friendly carousel for related learning cards.
 * Uses the library's own momentum, touch-direction detection and snapping;
 * the component only owns the requestAnimationFrame lifecycle.
 */
export default function SmooothyTrack({ children, label = "Explore learning destinations. Drag, swipe or use the arrow keys to move between cards." }: { children: ReactNode; label?: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const childCount = Array.isArray(children) ? children.length : 1;

  useEffect(() => {
    const element = trackRef.current;
    if (!element || element.children.length < 2) return;

    // Native horizontal scrolling is more reliable for touch browsers (especially iOS Safari).
    // Keep Smooothy momentum and keyboard handling for fine-pointer desktop devices only.
    if (window.matchMedia("(hover: none), (pointer: coarse)").matches) return;

    let easedSpeed = 0;
    const slider = new Core(element, {
      infinite: false,
      snap: true,
      variableWidth: true,
      lerpFactor: 0.16,
      dragSensitivity: 0.0038,
      snapStrength: 0.12,
      speedDecay: 0.88,
      bounceLimit: 0.28,
      scrollInput: false,
      virtualScroll: {
        mouseMultiplier: 0.45,
        touchMultiplier: 1.25,
        firefoxMultiplier: 30,
        useKeyboard: true,
        passive: true,
      },
      onUpdate: core => {
        easedSpeed = damp(easedSpeed, core.speed, 5, core.deltaTime);
        core.items.forEach((item, index) => {
          const parallax = core.parallaxValues?.[index] ?? 0;
          item.style.setProperty("--slide-parallax", (Math.max(-1, Math.min(1, parallax)) * 11).toFixed(2) + "px");
          item.style.setProperty("--slide-velocity", Math.min(1, Math.abs(easedSpeed)).toFixed(3));
        });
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
  }, [childCount]);

  return (
    <div className="lh-smooothy-viewport" role="region" aria-roledescription="carousel" aria-label={label} tabIndex={0}>
      <div className="lh-portal-grid lh-smooothy-track" ref={trackRef}>
        {children}
      </div>
    </div>
  );
}
