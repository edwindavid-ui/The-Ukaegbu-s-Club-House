import { useMemo, useState } from "react";

type AgeBand = "explorers" | "innovators";
type Pathway = { id: string; image: string; label: string; title: string; summary: string; outcome: string; skills: string[]; steps: string[]; prompt: string };
function projectImageUrl(source: string) {
  try {
    const image = new URL(source);
    if (image.hostname !== "images.unsplash.com") return source;
    image.searchParams.set("auto", "format");
    image.searchParams.set("fit", "crop");
    image.searchParams.set("w", "880");
    image.searchParams.set("q", "82");
    return image.toString();
  } catch { return source; }
}
const pathways: Record<AgeBand, Pathway[]> = {
  explorers: [
    { id:"story-lab", image:"https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=1100&q=85&auto=format&fit=crop", label:"READ · CREATE", title:"The Story Lab", summary:"Build reading confidence by turning a favourite idea into a tiny illustrated story.", outcome:"A four-part story with a beginning, a problem, a solution and a new word.", skills:["Reading","Vocabulary","Creative writing"], steps:["Choose a character and describe what they want.","Read a short story and notice how the character solves a problem.","Create four story scenes and read your story aloud."], prompt:"Guide me through the Story Lab. Help me create a four-part story and practise reading it aloud." },
    { id:"nature-detective", image:"https://images.unsplash.com/photo-1472396961693-142e6e269027?w=1100&q=85&auto=format&fit=crop", label:"SCIENCE · NOTICE", title:"Nature Detective", summary:"Observe the living world around you and record patterns like a young scientist.", outcome:"A nature observation page with three discoveries and one question to investigate.", skills:["Observation","Classification","Early science"], steps:["Choose a plant, insect or bird to observe safely with an adult.","Record its colour, shape, movement and where you found it.","Compare your observations and explain one pattern you noticed."], prompt:"Be my Nature Detective guide. Help me observe a living thing safely, record clues and explain a pattern." },
    { id:"mini-maker", image:"https://images.unsplash.com/photo-1581092921461-eab62e97a780?w=1100&q=85&auto=format&fit=crop", label:"DESIGN · BUILD", title:"Mini Maker Workshop", summary:"Plan and build a useful object from safe, reusable household materials.", outcome:"A labelled model and a short explanation of how it solves a problem.", skills:["Design thinking","Measuring","Problem solving"], steps:["Choose a small problem, such as keeping pencils together.","Draw a plan and list safe reusable materials with an adult.","Build, test and improve your model. Explain what changed."], prompt:"Guide me through a safe Mini Maker project. Help me plan, build, test and improve one useful object." }
  ],
  innovators: [
    { id:"code-studio", image:"https://images.unsplash.com/photo-1518770660439-4636190af475?w=1100&q=85&auto=format&fit=crop", label:"COMPUTING · BUILD", title:"Code Studio", summary:"Think like a software engineer: define a problem, design an algorithm and build a small interactive solution.", outcome:"A flowchart or working block-based program with a test plan.", skills:["Algorithms","Debugging","Computational thinking"], steps:["Choose a problem that a simple program could solve and write clear requirements.","Design an algorithm with sequence, decisions and repetition; draw its flowchart.","Build a prototype in a child-safe coding environment, test edge cases and document one bug you fixed."], prompt:"Act as my computing project mentor. Help me design an algorithm, build a small prototype, test edge cases and explain my debugging." },
    { id:"data-detective", image:"https://images.unsplash.com/photo-1509228468518-180dd4864904?w=1100&q=85&auto=format&fit=crop", label:"MATHEMATICS · INVESTIGATE", title:"Data Detective", summary:"Collect a small dataset, analyse it and communicate what the evidence does and does not show.", outcome:"A labelled table, a chart and a short evidence-based conclusion.", skills:["Statistics","Data literacy","Critical thinking"], steps:["Choose a measurable question, such as which school-free-time activity is most popular; ask permission before collecting responses.","Collect at least ten anonymous responses and organise the values in a table.","Calculate totals or percentages, choose a suitable chart and write a conclusion that separates evidence from opinion."], prompt:"Be my data investigation mentor. Help me choose a measurable question, organise anonymous data, select a chart and explain limitations." },
    { id:"young-enterprise", image:"https://images.unsplash.com/photo-1556761175-b413da4baf72?w=1100&q=85&auto=format&fit=crop", label:"MONEY · CREATE", title:"Young Enterprise Studio", summary:"Design a helpful product or service, understand its costs and test whether people would value it.", outcome:"A one-page business canvas with a customer, value proposition, cost estimate and feedback plan.", skills:["Financial literacy","Communication","Entrepreneurship"], steps:["Identify a real, harmless problem and describe who experiences it.","Sketch a product or service and list materials, time and likely costs; use fictional figures if needed.","Create a simple price-and-cost calculation, ask for adult-supervised feedback and improve your idea."], prompt:"Mentor me through a child-safe enterprise project. Help me identify a customer problem, estimate costs, test value and explain my assumptions." }
  ]
};

function moveProjectCard(event: React.PointerEvent<HTMLElement>) {
  if (event.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const card = event.currentTarget;
  const rect = card.getBoundingClientRect();
  const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
  const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
  card.style.setProperty("--project-tilt-x", ((0.5 - y) * 2.8).toFixed(2) + "deg");
  card.style.setProperty("--project-tilt-y", ((x - 0.5) * 3.4).toFixed(2) + "deg");
  card.style.setProperty("--project-image-x", ((x - 0.5) * -8).toFixed(2) + "px");
  card.style.setProperty("--project-image-y", ((y - 0.5) * -6).toFixed(2) + "px");
}
function resetProjectCard(event: React.PointerEvent<HTMLElement>) {
  const card = event.currentTarget;
  card.style.setProperty("--project-tilt-x", "0deg");
  card.style.setProperty("--project-tilt-y", "0deg");
  card.style.setProperty("--project-image-x", "0px");
  card.style.setProperty("--project-image-y", "0px");
}
export default function PhaseThreePathways({ ageBand, completedProjects, onToggleProject }: { ageBand: AgeBand; completedProjects?: string[]; onToggleProject?: (id: string) => void }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const storageKey = "ukaegbu-phase-three-pathways-" + ageBand;
  const [localDone, setLocalDone] = useState<string[]>(() => {
    try { const value = JSON.parse(localStorage.getItem(storageKey) || "[]"); return Array.isArray(value) ? value.filter((x): x is string => typeof x === "string") : []; }
    catch { return []; }
  });
  const done = completedProjects ?? localDone;
  const items = useMemo(() => pathways[ageBand], [ageBand]);
  function toggleDone(id: string) {
    if (onToggleProject) { onToggleProject(id); return; }
    const next = done.includes(id) ? done.filter(item => item !== id) : [...done, id];
    setLocalDone(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch {}
  }
  return <section className="nc-phase-three-pathways" aria-labelledby="nc-phase-three-title">
    <div className="nc-phase-three-heading">
      <div><p className="nc-eyebrow">LEARN BY MAKING</p><h2 id="nc-phase-three-title">{ageBand === "explorers" ? "Small projects. Big discoveries." : "Turn knowledge into real work."}</h2><p>{ageBand === "explorers" ? "Choose a guided mini-adventure. Read, notice and make something you can explain." : "Go beyond reading. Investigate a question, build a prototype and communicate what the evidence tells you."}</p></div>
      <span className="nc-phase-three-count">{done.length}/{items.length}<small>PROJECTS</small></span>
    </div>
    <div className="nc-phase-three-grid">
      {items.map((item,index)=><article className={"nc-phase-three-card" + (expanded===item.id?" is-expanded":"") + (done.includes(item.id)?" is-complete":"")} key={item.id} onPointerMove={moveProjectCard} onPointerLeave={resetProjectCard}>
        <div className="nc-phase-three-visual"><img src={projectImageUrl(item.image)} alt="" loading="lazy" decoding="async" onError={event=>{event.currentTarget.style.display="none";}}/><span>{item.title}</span></div>
        <div className="nc-phase-three-card-top"><span>{String(index+1).padStart(2,"0")} / {item.label}</span><span className="nc-phase-three-status">{done.includes(item.id)?"COMPLETED":"GUIDED PROJECT"}</span></div>
        <h3>{item.title}</h3><p>{item.summary}</p>
        <div className="nc-phase-three-skills">{item.skills.map(skill=><span key={skill}>{skill}</span>)}</div>
        <button className="nc-phase-three-expand" type="button" aria-expanded={expanded===item.id} aria-controls={"phase-three-detail-"+item.id} onClick={()=>setExpanded(expanded===item.id?null:item.id)}>{expanded===item.id?"Close project":"Open project"} <span aria-hidden="true">{expanded===item.id?"−":"＋"}</span></button>
        {expanded===item.id&&<div className="nc-phase-three-detail" id={"phase-three-detail-"+item.id}>
          <p className="nc-phase-three-outcome"><b>What you will make</b><span>{item.outcome}</span></p>
          <ol>{item.steps.map((step,i)=><li key={i}><span className="nc-phase-three-step-number" aria-hidden="true">{String(i+1).padStart(2,"0")}</span><span className="nc-phase-three-step-copy">{step}</span></li>)}</ol>
          <button type="button" className="nc-phase-three-guide" onClick={()=>window.dispatchEvent(new CustomEvent("clubhouse-prefill-question",{detail:item.prompt}))}>Work through this with the Guide</button>
          <button type="button" className="nc-phase-three-done" onClick={()=>toggleDone(item.id)}>{done.includes(item.id)?"Mark as in progress":"Mark project complete"}</button>
        </div>}
      </article>)}
    </div>
  </section>;
}
