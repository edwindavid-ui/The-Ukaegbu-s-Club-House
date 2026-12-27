import { useEffect, useMemo, useState, type PointerEvent as ReactPointerEvent, type CSSProperties } from "react";
import "./topic-visual-story.css";
import "./living-clubhouse.css";
import TopicScene3D from "./TopicScene3D";

type Props = {
  lessonId: string;
  title: string;
  tag: string;
  image?: string;
  ageBand: "explorers" | "innovators";
  steps?: ReadonlyArray<ReadonlyArray<string>>;
};

const FALLBACKS: Record<string, string> = {
  space: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1600&q=85",
  earth: "https://images.unsplash.com/photo-1534088568595-a066f410bcda?w=1600&q=85",
  biology: "https://images.unsplash.com/photo-1530210124550-912dc1381cb8?w=1600&q=85",
  nature: "https://images.unsplash.com/photo-1472396961693-142e6e269027?w=1600&q=85",
  technology: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1600&q=85",
  maths: "https://images.unsplash.com/photo-1509228468518-180dd4864904?w=1600&q=85",
  reading: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=1600&q=85",
  money: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1600&q=85",
};

function fallbackFor(tag: string) {
  const value = tag.toLowerCase();
  if (/space|astronomy|planet/.test(value)) return FALLBACKS.space;
  if (/biology|health|body|living|science/.test(value)) return FALLBACKS.biology;
  if (/nature|ecology|environment|geography|earth|plant/.test(value)) return FALLBACKS.nature;
  if (/technology|comput|digital|electric|engineering/.test(value)) return FALLBACKS.technology;
  if (/math|number|measurement|data/.test(value)) return FALLBACKS.maths;
  if (/english|literacy|language|reading|story/.test(value)) return FALLBACKS.reading;
  if (/money|business|econom|finance/.test(value)) return FALLBACKS.money;
  return FALLBACKS.earth;
}

export default function TopicVisualStory({ lessonId, title, tag, image, ageBand, steps = [] }: Props) {
  const visual = image || fallbackFor(tag);
  const visualSteps = useMemo(() => steps.slice(0, 6), [steps]);
  const [active, setActive] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [imageReady, setImageReady] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [imageSource, setImageSource] = useState(visual);

  useEffect(() => {
    setActive(0);
    setTilt({ x: 0, y: 0 });
    setImageReady(false);
    setImageFailed(false);
    setImageSource(visual);
  }, [lessonId, visual]);

  const selected = visualSteps[active];
  const heading = selected?.[0] || "Look closely";
  const explanation = selected?.[1] || "Explore the image, notice the details and connect what you see to the lesson.";

  function moveStage(event: ReactPointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    setTilt({ x: y * -3.2, y: x * 4.2 });
  }

  const description = ageBand === "explorers"
    ? "Choose a stage to follow the idea, then turn the model below to explore it."
    : "Move through the stages, inspect the model and connect each process to the evidence.";

  return (
    <section className="topic-visual-story lh-visual-story" aria-label={"Visual investigation for " + title}>
      <header className="lh-visual-heading">
        <div>
          <span className="lh-visual-index">FIELD STUDY / {String(active + 1).padStart(2, "0")}</span>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        <span className="lh-visual-subject">{tag}</span>
      </header>

      <div className="lh-visual-layout">
        <div
          className={"lh-visual-stage " + (imageReady ? "is-ready" : "") + (imageFailed ? "is-fallback" : "")}
          onPointerMove={moveStage}
          onPointerLeave={() => setTilt({ x: 0, y: 0 })}
          style={{ "--visual-tilt-x": tilt.x + "deg", "--visual-tilt-y": tilt.y + "deg" } as CSSProperties}
        >
          <div className="lh-visual-image-wrap">
            <img
              src={imageSource}
              alt={"Detailed visual reference for " + title}
              loading="lazy"
              decoding="async"
              onLoad={() => setImageReady(true)}
              onError={() => {
                const fallback = fallbackFor(tag);
                if (imageSource !== fallback) {
                  setImageReady(false);
                  setImageSource(fallback);
                } else {
                  setImageFailed(true);
                }
              }}
            />
          </div>
          <div className="lh-visual-image-shade" />
          <div className="lh-visual-grid" aria-hidden="true" />
          <div className="lh-visual-hotspots" role="group" aria-label="Explore details in the reference image">
            {visualSteps.map((step, index) => {
              const points = [[24, 34], [53, 25], [76, 43], [34, 68], [66, 73], [84, 78]];
              const [left, top] = points[index % points.length];
              return <button
                key={step[0] + "-hotspot"}
                type="button"
                className={"lh-visual-hotspot" + (active === index ? " is-active" : "")}
                style={{ left: left + "%", top: top + "%" }}
                aria-label={"Observation " + (index + 1) + ": " + step[0]}
                aria-pressed={active === index}
                onClick={() => setActive(index)}
              ><span>{String(index + 1).padStart(2, "0")}</span></button>;
            })}
          </div>
          <div className="lh-visual-caption">
            <span>VISUAL FIELD NOTE</span>
            <b>{heading}</b>
          </div>
          <span className="lh-visual-drag-note">REFERENCE IMAGE <i>↗</i></span>
        </div>

        <aside className="lh-visual-inspector" aria-live="polite">
          <div className="lh-visual-inspector-top">
            <span>OBSERVATION {String(active + 1).padStart(2, "0")}</span>
            <span>{String(Math.max(visualSteps.length, 1)).padStart(2, "0")} STAGES</span>
          </div>
          <div className="lh-visual-number">{String(active + 1).padStart(2, "0")}</div>
          <h3>{heading}</h3>
          <p>{explanation}</p>
          <div className="lh-visual-step-list" aria-label="Visual stages">
            {visualSteps.map((step, index) => (
              <button
                type="button"
                key={step[0] + index}
                className={active === index ? "is-active" : ""}
                onClick={() => setActive(index)}
                aria-current={active === index ? "step" : undefined}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
                <b>{step[0]}</b>
                <i aria-hidden="true">↗</i>
              </button>
            ))}
          </div>
        </aside>
      </div>

      <TopicScene3D lessonId={lessonId} active={active} ageBand={ageBand} />

      <div className="lh-visual-question">
        <span>{ageBand === "explorers" ? "NOTICE & WONDER" : "ANALYSE & EXPLAIN"}</span>
        <p>{ageBand === "explorers"
          ? "What detail stands out? Describe what you notice, then ask one question about it."
          : "What evidence in this scene supports the explanation? Predict what would change if one part of the process were different."}</p>
      </div>
    </section>
  );
}
