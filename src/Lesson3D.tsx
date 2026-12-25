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
const photo = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=88`;
const supportingImages: Record<string, [string, string]> = {
  water: [photo("photo-1534274988757-a28bf1a57c17"), photo("photo-1518837695005-2083093ee35b")],
  plants: [photo("photo-1441974231531-c6227db76b6e"), photo("photo-1497250681960-ef046c08a56e")],
  space: [photo("photo-1462331940025-496dfbfc7564"), photo("photo-1451187580459-43490279c0fa")],
  fractions: [photo("photo-1490645935967-10de6ba17061"), photo("photo-1547592180-85f173990554")],
  foodweb: [photo("photo-1500382017468-9049fed747ef"), photo("photo-1448375240586-882707db888b")],
  animals: [photo("photo-1546182990-dffeafbe841d"), photo("photo-1459262838948-3e2de6c1ec80")],
  nigeria: [photo("photo-1500530855697-b586d89ba3ee"), photo("photo-1516026672322-bc52d61a55d5")],
  electricity: [photo("photo-1518770660439-4636190af475"), photo("photo-1473341304170-971dccb5ac1e")],
  weather: [photo("photo-1500534623283-312aade485b7"), photo("photo-1499346030926-9a72daac6c63")],
  forces: [photo("photo-1532298229144-0ec0c57515c7"), photo("photo-1519681393784-d120267933ba")],
  materials: [photo("photo-1513364776144-60967b0f800f"), photo("photo-1503602642458-232111445657")],
  money: [photo("photo-1554224155-6726b3ff858f"), photo("photo-1579621970563-ebec7560ff3e")],
  coding: [photo("photo-1519389950473-47ba0277781c"), photo("photo-1498050108023-c5249f4df085")],
  history: [photo("photo-1461360370896-922624d12aa1"), photo("photo-1500530855697-b586d89ba3ee")],
  shapes: [photo("photo-1513364776144-60967b0f800f"), photo("photo-1509228468518-180dd4864904")],
  stories: [photo("photo-1512820790803-83ca734da794"), photo("photo-1476275466078-4007374efbbe")],
  measurement: [photo("photo-1509228468518-180dd4864904"), photo("photo-1518770660439-4636190af475")],
  citizenship: [photo("photo-1529156069898-49953e39b3ac"), photo("photo-1511632765486-a01980e01a18")],
  health: [photo("photo-1490645935967-10de6ba17061"), photo("photo-1505751172876-fa1923c5c528")],
  engineering: [photo("photo-1530124566582-a618bc2615dc"), photo("photo-1581092921461-eab62e97a780")],
  music: [photo("photo-1511379938547-c1f69419868d"), photo("photo-1507838153414-b4b713384a76")],
  french: [photo("photo-1503676260728-1c00da094a0b"), photo("photo-1492684223066-81342ee5ff30")],
  art: [photo("photo-1513519245088-0e12902e5a38"), photo("photo-1513475382585-d06e58bcb0e0")],
  movement: [photo("photo-1517836357463-d25dfeac3438"), photo("photo-1518611012118-696072aa579a")],
  farming: [photo("photo-1500382017468-9049fed747ef"), photo("photo-1416879595882-3373a0480b5b")],
  languages: [photo("photo-1455390582262-044cdead277a"), photo("photo-1499750310107-5fef28a66643")],
};
const fallbackImages = [photo("photo-1500530855697-b586d89ba3ee"), photo("photo-1519681393784-d120267933ba")];
const positions: [number, number][] = [[23, 29], [70, 28], [48, 66], [79, 70]];
const sceneMeta = [
  { label: "01 · OBSERVE", title: "Look closely", point: 0 },
  { label: "02 · EXPLORE", title: "See how it works", point: 1 },
  { label: "03 · DISCOVER", title: "Make the connection", point: 3 },
] as const;

export default function Lesson3D({ topicId, image, alt, ageBand }: Props) {
  const [scene, setScene] = useState(0);
  const [point, setPoint] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [tilt, setTilt] = useState(0);
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const labels = stages[topicId] || stages.default;
  const supporting = supportingImages[topicId] || fallbackImages;
  const sceneImages = [image || photo("photo-1446776811953-b23d57bd21aa"), supporting[0], supporting[1]];
  const current = sceneMeta[scene];
  const detail = scene === 0
    ? `Start with the real-world picture. Find “${labels[0]}” and notice what is happening.`
    : scene === 1
      ? `Follow “${labels[1]}” and “${labels[2]}”. Compare the changes and think about why they happen.`
      : `Use what you discovered about “${labels[3]}” to explain the big idea in your own words.`;
  const moveToScene = (index: number) => {
    const next = Math.max(0, Math.min(2, index));
    setScene(next);
    setPoint(sceneMeta[next].point);
    if (soundEnabled) playChime("tap");
  };
  const moveToPoint = (index: number) => {
    setPoint(index);
    setScene(index === 0 ? 0 : index < 3 ? 1 : 2);
    if (soundEnabled) playChime("tap");
  };
  const fallback = photo("photo-1446776811953-b23d57bd21aa");
  return <div className="lesson-3d-widget nc-immersion-widget">
    <div className="nc-immersion-stage" role="group" aria-label={`Three photographic learning scenes about ${alt}. Select a scene or focus point to explore.`}>
      <div className="nc-immersion-photo"
        style={{ cursor: drag ? "grabbing" : "grab", touchAction: "pan-y", transform: `perspective(1200px) rotateX(${tilt}deg) rotateY(${rotation}deg) scale(${zoom})` }}
        onPointerDown={event => { if (event.pointerType === "mouse") event.currentTarget.setPointerCapture(event.pointerId); setDrag({ x: event.clientX, y: event.clientY }); }}
        onPointerMove={event => { if (!drag) return; const dx = event.clientX - drag.x; const dy = event.clientY - drag.y; setRotation(value => Math.max(-10, Math.min(10, value + dx * .045))); setTilt(value => Math.max(-7, Math.min(7, value - dy * .035))); setDrag({ x: event.clientX, y: event.clientY }); }}
        onPointerUp={() => setDrag(null)} onPointerCancel={() => setDrag(null)}>
        <img key={scene} className="nc-immersion-image" src={sceneImages[scene]} alt={`${alt}: ${current.title}`} loading={scene === 0 ? "eager" : "lazy"} onError={event => { event.currentTarget.src = fallback; }} />
        <div className="nc-immersion-vignette" />
        <div className="nc-immersion-topline"><span>THE FIELD JOURNAL</span><span>{current.label}</span></div>
        <div className="nc-immersion-points">{positions.map((position, index) => <button key={index} type="button" className={`nc-immersion-point ${point === index ? "active" : ""}`} style={{ left: position[0] + "%", top: position[1] + "%" }} aria-label={`Explore: ${labels[index]}`} aria-pressed={point === index} onClick={() => moveToPoint(index)}><span>{index + 1}</span></button>)}</div>
        <div className="nc-immersion-caption"><span>{current.title}</span><strong>{labels[point]}</strong><p>{detail}</p></div>
      </div>
    </div>
    <div className="nc-immersion-controls">
      <div className="nc-immersion-intro"><span>{ageBand === "5–7" ? "LOOK · TAP · WONDER" : "OBSERVE · EXPLORE · EXPLAIN"}</span><small>Three real-world scenes · one big idea</small></div>
      <div className="nc-immersion-scenes" role="tablist" aria-label="Choose an immersive learning scene">
        {sceneMeta.map((item, index) => <button key={item.label} type="button" role="tab" aria-selected={scene === index} className={scene === index ? "active" : ""} onClick={() => moveToScene(index)}><span>{item.label}</span><strong>{item.title}</strong></button>)}
      </div>
      <div className="nc-immersion-tools">
        <button type="button" aria-pressed={soundEnabled} onClick={() => setSoundEnabled(value => !value)}>Sound {soundEnabled ? "on" : "off"}</button>
        <button type="button" onClick={() => setRotation(value => Math.max(-10, value - 3))} aria-label="Turn the picture left">Turn left</button>
        <button type="button" onClick={() => setRotation(value => Math.min(10, value + 3))} aria-label="Turn the picture right">Turn right</button>
        <button type="button" onClick={() => setZoom(value => Math.max(1, +(value - .12).toFixed(2)))} disabled={zoom <= 1} aria-label="Zoom out">Zoom out</button>
        <button type="button" onClick={() => setZoom(value => Math.min(1.45, +(value + .12).toFixed(2)))} disabled={zoom >= 1.45} aria-label="Zoom in">Zoom in</button>
        <button type="button" onClick={() => { setZoom(1); setRotation(0); setTilt(0); }}>Reset view</button>
      </div>
      <div className="nc-immersion-navigation"><button type="button" disabled={scene === 0} onClick={() => moveToScene(scene - 1)}>Previous scene</button><button type="button" onClick={() => moveToScene((scene + 1) % 3)}>{scene === 2 ? "Explore again" : "Next scene"}</button></div>
      <p className="nc-immersion-prompt" aria-live="polite">{detail} {ageBand === "5–7" ? "Tell the Guide one thing you noticed." : "Use evidence from the image to explain your thinking."}</p>
    </div>
  </div>;
}
