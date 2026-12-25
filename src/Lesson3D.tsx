import { useState } from "react";

type Props = { topicId: string; image?: string; alt: string; ageBand: "5–7" | "9–12" };
const stages: Record<string, string[]> = {
  water: ["Sun warms the sea", "Water vapour rises", "Clouds gather", "Rain returns to Earth"],
  plants: ["A seed begins to grow", "Roots reach into the soil", "Leaves turn towards light", "A plant supports life"],
  space: ["Meet our star", "Explore Earth's orbit", "Look at the Moon", "Notice day and night"],
  fractions: ["Look at the whole", "Find equal parts", "Compare the shaded parts", "Name the fraction"],
  animals: ["Explore the habitat", "Observe the animals", "Follow feeding links", "Protect the ecosystem"],
  foodweb: ["Find the producers", "Follow the consumers", "Meet the decomposers", "Trace the food web"],
  electricity: ["Find the power source", "Follow the circuit", "Close the switch", "Observe the light"],
  sound: ["Find the vibrating object", "Notice the sound waves", "Explore how ears listen", "Describe the sound"],
  machines: ["Find the effort", "Locate the pivot", "Observe the load", "Test the simple machine"],
  nigeria: ["Explore the coast", "Follow the rivers", "Compare the landscapes", "Meet the communities"],
  materials: ["Observe the material", "Compare its shape", "Explore its state", "Notice a change"],
  default: ["Look closely", "Explore the details", "Compare what you see", "Explain your discovery"],
};
const positions: [number, number][] = [[22, 30], [72, 26], [48, 65], [78, 72]];
export default function Lesson3D({ topicId, image, alt, ageBand }: Props) {
  const [stage, setStage] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [tilt, setTilt] = useState(0);
  const mapped = ({ weather: "water", forces: "machines", engineering: "machines" } as Record<string, string>)[topicId];
  const labels = stages[topicId] || stages[mapped || ""] || stages.default;
  const title = labels[stage];
  const fallback = "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1400&q=85";
  return <div className="lesson-3d-widget nc-photo-explorer">
    <div className="lesson-3d-canvas nc-photo-explorer-stage" role="group" aria-label={`Immersive photo exploration: ${alt}. Use the stage buttons and image controls to inspect the scene.`}>
      <div className="nc-photo-depth" style={{ transform: `perspective(1100px) rotateX(${tilt}deg) rotateY(${rotation}deg) scale(${zoom})` }}>
        <img src={image || fallback} alt={alt} loading="lazy" onError={event => { event.currentTarget.src = fallback; }} />
        <div className="nc-photo-shade" />
        <div className="nc-photo-hotspots">{positions.map((position, index) => <button key={index} type="button" className={`nc-photo-hotspot ${stage === index ? "active" : ""}`} style={{ left: position[0] + "%", top: position[1] + "%" }} aria-label={`Explore: ${labels[index]}`} aria-pressed={stage === index} onClick={() => setStage(index)}><span>{index + 1}</span></button>)}</div>
        <div className="nc-photo-caption"><span>FIELD NOTE {String(stage + 1).padStart(2, "0")} / 04</span><strong>{title}</strong></div>
      </div>
    </div>
    <div className="lesson-3d-controls nc-photo-controls">
      <div className="nc-photo-control-heading"><span>{ageBand === "5–7" ? "LOOK, TAP AND DISCOVER" : "INTERACTIVE FIELD EXPLORER"}</span><small>Photographic learning scene</small></div>
      <div className="nc-photo-tools"><button type="button" onClick={() => setRotation(value => Math.max(-12, value - 4))} aria-label="Rotate image left">Rotate left</button><button type="button" onClick={() => setRotation(value => Math.min(12, value + 4))} aria-label="Rotate image right">Rotate right</button><button type="button" onClick={() => setZoom(value => Math.max(1, +(value - 0.12).toFixed(2)))} disabled={zoom <= 1} aria-label="Zoom out">Zoom out</button><button type="button" onClick={() => setZoom(value => Math.min(1.55, +(value + 0.12).toFixed(2)))} disabled={zoom >= 1.55} aria-label="Zoom in">Zoom in</button><button type="button" className="lesson-3d-reset" onClick={() => { setZoom(1); setRotation(0); setTilt(0); }}>Reset view</button></div>
      <div className="nc-photo-stage-list">{labels.map((label, index) => <button key={label} type="button" aria-label={`Show exploration point ${index + 1}: ${label}`} aria-pressed={stage === index} className={stage === index ? "active" : ""} onClick={() => setStage(index)}>{index + 1}<span>{label}</span></button>)}</div>
      <p aria-live="polite"><strong>{title}.</strong> {ageBand === "5–7" ? "Tap a glowing point, then use the picture controls to look around. Tell the Guide what you notice." : "Select a point to inspect the scene. Compare details, describe what changes, and explain the evidence you can see."}</p>
      <div className="lesson-3d-next"><button type="button" onClick={() => setStage(value => Math.max(0, value - 1))} disabled={stage === 0}>Previous point</button><button type="button" onClick={() => setStage(value => (value + 1) % labels.length)}>{stage === labels.length - 1 ? "Start again" : "Next point"}</button></div>
    </div>
  </div>;
}
