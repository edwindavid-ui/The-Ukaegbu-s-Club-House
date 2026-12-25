import { useState } from "react";
import { playChime } from "./sounds";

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
  money: ["Identify a need", "Compare prices", "Plan a budget", "Make a thoughtful choice"],
  coding: ["Understand the task", "Arrange the instructions", "Run the program", "Find and fix a bug"],
  history: ["Look closely at a source", "Place events in time", "Compare the evidence", "Explain what changed"],
  french: ["Listen to the greeting", "Notice the new words", "Practise the phrase", "Use it in a conversation"],
  art: ["Notice colour and shape", "Explore texture", "Compare the composition", "Create your own idea"],
  movement: ["Prepare your body", "Practise the movement", "Find your balance", "Reflect on progress"],
  farming: ["Prepare the soil", "Plant the crop", "Care for growing plants", "Harvest responsibly"],
  languages: ["Listen to the sounds", "Break words into syllables", "Compare meanings", "Use words in a sentence"],
  measurement: ["Choose a unit", "Estimate the amount", "Measure carefully", "Compare the results"],
  citizenship: ["Notice the community", "Explore shared rights", "Practise responsibility", "Make a positive difference"],
  health: ["Choose nourishing food", "Practise healthy habits", "Notice wellbeing", "Ask a trusted adult"],
  stories: ["Meet the characters", "Explore the setting", "Follow the plot", "Share your interpretation"],
  default: ["Look closely", "Explore the details", "Compare what you see", "Explain your discovery"],
};
const positions: [number, number][] = [[22, 30], [72, 26], [48, 65], [78, 72]];
export default function Lesson3D({ topicId, image, alt, ageBand }: Props) {
  const [stage, setStage] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [tilt, setTilt] = useState(0);
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const moveToStage = (index: number) => { setStage(index); if (soundEnabled) playChime("tap"); };
  const mapped = ({ weather: "water", forces: "machines", engineering: "machines" } as Record<string, string>)[topicId];
  const labels = stages[topicId] || stages[mapped || ""] || stages.default;
  const title = labels[stage];
  const fallback = "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1400&q=85";
  return <div className="lesson-3d-widget nc-photo-explorer">
    <div className="lesson-3d-canvas nc-photo-explorer-stage" role="group" aria-label={`Immersive photo exploration: ${alt}. Drag the image to look around, or use the stage buttons and image controls.`} onPointerDown={event => { if (event.pointerType === "mouse") event.currentTarget.setPointerCapture(event.pointerId); setDrag({ x: event.clientX, y: event.clientY }); }} onPointerMove={event => { if (!drag) return; const dx = event.clientX - drag.x; const dy = event.clientY - drag.y; setRotation(value => Math.max(-12, Math.min(12, value + dx * 0.06))); setTilt(value => Math.max(-8, Math.min(8, value - dy * 0.04))); setDrag({ x: event.clientX, y: event.clientY }); }} onPointerUp={() => setDrag(null)} onPointerCancel={() => setDrag(null)} style={{ cursor: drag ? "grabbing" : "grab", touchAction: "pan-y" }}>
      <div className="nc-photo-depth" style={{ transform: `perspective(1100px) rotateX(${tilt}deg) rotateY(${rotation}deg) scale(${zoom})` }}>
        <img src={image || fallback} alt={alt} loading="lazy" onError={event => { event.currentTarget.src = fallback; }} />
        <div className="nc-photo-shade" />
        <div className="nc-photo-hotspots">{positions.map((position, index) => <button key={index} type="button" className={`nc-photo-hotspot ${stage === index ? "active" : ""}`} style={{ left: position[0] + "%", top: position[1] + "%" }} aria-label={`Explore: ${labels[index]}`} aria-pressed={stage === index} onClick={() => moveToStage(index)}><span>{index + 1}</span></button>)}</div>
        <div className="nc-photo-caption"><span>FIELD NOTE {String(stage + 1).padStart(2, "0")} / 04</span><strong key={stage}>{title}</strong></div>
      </div>
    </div>
    <div className="lesson-3d-controls nc-photo-controls">
      <div className="nc-photo-control-heading"><span>{ageBand === "5–7" ? "LOOK, TAP AND DISCOVER" : "INTERACTIVE FIELD EXPLORER"}</span><small>Photographic learning scene</small></div>
      <div className="nc-photo-tools"><button type="button" aria-pressed={soundEnabled} onClick={() => setSoundEnabled(value => !value)}>Sound {soundEnabled ? "on" : "off"}</button><button type="button" onClick={() => setRotation(value => Math.max(-12, value - 4))} aria-label="Rotate image left">Rotate left</button><button type="button" onClick={() => setRotation(value => Math.min(12, value + 4))} aria-label="Rotate image right">Rotate right</button><button type="button" onClick={() => setZoom(value => Math.max(1, +(value - 0.12).toFixed(2)))} disabled={zoom <= 1} aria-label="Zoom out">Zoom out</button><button type="button" onClick={() => setZoom(value => Math.min(1.55, +(value + 0.12).toFixed(2)))} disabled={zoom >= 1.55} aria-label="Zoom in">Zoom in</button><button type="button" className="lesson-3d-reset" onClick={() => { setZoom(1); setRotation(0); setTilt(0); }}>Reset view</button></div>
      <div className="nc-photo-stage-list">{labels.map((label, index) => <button key={label} type="button" aria-label={`Show exploration point ${index + 1}: ${label}`} aria-pressed={stage === index} className={stage === index ? "active" : ""} onClick={() => moveToStage(index)}>{index + 1}<span>{label}</span></button>)}</div>
      <p aria-live="polite"><strong>{title}.</strong> {ageBand === "5–7" ? "Tap a glowing point, then use the picture controls to look around. Tell the Guide what you notice." : "Select a point to inspect the scene. Compare details, describe what changes, and explain the evidence you can see."}</p>
      <div className="lesson-3d-next"><button type="button" onClick={() => moveToStage(Math.max(0, stage - 1))} disabled={stage === 0}>Previous point</button><button type="button" onClick={() => moveToStage((stage + 1) % labels.length)}>{stage === labels.length - 1 ? "Start again" : "Next point"}</button></div>
    </div>
  </div>;
}
