import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { lessons } from "./content";
import "./new-clubhouse.css";

type AgeBand = "explorers" | "innovators";
type Page = "home" | "learn" | "play" | "ask";
type Lesson = (typeof lessons)[number];
const GameArcade = lazy(() => import("./GameArcade"));

function savedAge(): AgeBand | null {
  try { const v = localStorage.getItem("ukaegbu-age-band"); return v === "explorers" || v === "innovators" ? v : null; }
  catch { return null; }
}
function Loading() { return <div className="nc-loading" role="status">Opening the Club House…</div>; }

function Tutor({ ageBand }: { ageBand: AgeBand }) {
  const [question,setQuestion]=useState("");
  const [answer,setAnswer]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [recording,setRecording]=useState(false);
  const recorder=useRef<MediaRecorder|null>(null);
  const chunks=useRef<Blob[]>([]);
  const age=ageBand==="explorers"?"5–7":"9–12";
  async function ask(q:string) {
    if(!q.trim()||busy)return;
    setBusy(true);setError("");setAnswer("");
    try {
      const res=await fetch("/api/v1/tutor",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:q.trim(),ageBand:age,context:{purpose:"child-friendly learning companion"}})});
      const data=await res.json();
      if(!res.ok)throw new Error(data.error||data.detail||"The learning guide is unavailable. Try again.");
      setAnswer(data.answer||"I couldn't form an answer. Please try another question.");
    } catch(e) { setError(e instanceof Error?e.message:"Connection problem. Please try again."); }
    finally { setBusy(false); }
  }
  async function startRecording() {
    setError("");
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){setError("Voice recording is not supported by this browser. You can type your question instead.");return;}
    try {
      const stream=await navigator.mediaDevices.getUserMedia({audio:true});
      const mime=["audio/webm;codecs=opus","audio/webm","audio/mp4"].find(x=>MediaRecorder.isTypeSupported(x));
      const r=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);
      chunks.current=[];recorder.current=r;
      r.ondataavailable=e=>{if(e.data.size)chunks.current.push(e.data)};
      r.onstop=async()=>{
        stream.getTracks().forEach(t=>t.stop());
        const blob=new Blob(chunks.current,{type:r.mimeType||"audio/webm"});
        if(blob.size>3_000_000){setError("That recording is too long. Please try a shorter question.");return;}
        setBusy(true);
        try{
          const base64=await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(",")[1]||"");reader.onerror=reject;reader.readAsDataURL(blob)});
          const res=await fetch("/api/v1/voice-chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({audioBase64:base64,mimeType:blob.type.split(";")[0],ageBand:age,context:{purpose:"child-friendly learning companion"},history:[]})});
          const data=await res.json();if(!res.ok)throw new Error(data.error||"Voice conversation failed.");
          setAnswer(data.answer||"I couldn't understand that. Please try again.");
          if(data.audioBase64){const audio=new Audio("data:"+(data.mimeType||"audio/wav")+";base64,"+data.audioBase64);await audio.play().catch(()=>{});}
        }catch(e){setError(e instanceof Error?e.message:"Voice connection problem.");}
        finally{setBusy(false);}
      };
      r.start();setRecording(true);
      window.setTimeout(()=>{if(r.state==="recording"){r.stop();setRecording(false)}},12000);
    }catch{setError("Microphone access was blocked. Allow microphone access or type your question.");}
  }
  function stopRecording(){if(recorder.current?.state==="recording"){recorder.current.stop();setRecording(false)}}
  return <section className="nc-tutor">
    <p className="nc-eyebrow">YOUR LEARNING COMPANION</p><h2>Ask a question. Explore an idea.</h2>
    <p className="nc-muted">A friendly guide for curious minds. Ask about a lesson, a puzzle, or something you noticed today.</p>
    <form onSubmit={e=>{e.preventDefault();void ask(question)}} className="nc-ask-form">
      <label className="nc-sr" htmlFor="nc-question">Your question</label>
      <textarea id="nc-question" value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Why does the Moon change shape?" maxLength={1200}/>
      <div className="nc-form-actions"><button className="nc-button nc-primary" disabled={busy||!question.trim()}>{busy?"Thinking…":"Ask"}</button><button type="button" className="nc-button nc-secondary" onClick={recording?stopRecording:()=>void startRecording()} disabled={busy}>{recording?"Stop recording":"Ask by voice"}</button></div>
    </form>
    {busy&&<p className="nc-status" role="status">Working on your question…</p>}
    {error&&<p className="nc-error" role="alert">{error}</p>}
    {answer&&<article className="nc-answer"><p className="nc-eyebrow">A THOUGHT TO EXPLORE</p><p>{answer}</p><button className="nc-text-button" onClick={()=>{const u=new SpeechSynthesisUtterance(answer);u.lang="en-GB";speechSynthesis.cancel();speechSynthesis.speak(u)}}>Read answer aloud</button></article>}
    <p className="nc-small">For learning support, not a substitute for a trusted adult. Do not share private information.</p>
  </section>;
}

function LessonView({lesson,onBack,ageBand}:{lesson:Lesson;onBack:()=>void;ageBand:AgeBand}) {
  const [step,setStep]=useState(0);const [choice,setChoice]=useState<number|null>(null);
  const steps=lesson.steps||[];
  return <article className="nc-lesson">
    <button className="nc-back" onClick={onBack}>Back to discoveries</button>
    <p className="nc-eyebrow">{lesson.tag}</p><h1>{lesson.title}</h1><p className="nc-lead">{lesson.intro}</p>
    {lesson.img&&<img className="nc-lesson-image" src={lesson.img} alt="" loading="lazy"/>}
    <div className="nc-step-count">PART {Math.min(step+1,steps.length)} OF {steps.length}</div>
    {steps[step]&&<section className="nc-step"><h2>{steps[step][0]}</h2><p>{steps[step][1]}</p><div className="nc-step-actions"><button className="nc-button nc-secondary" disabled={step===0} onClick={()=>setStep(s=>s-1)}>Previous</button><button className="nc-button nc-primary" onClick={()=>{setStep(s=>Math.min(s+1,steps.length));setChoice(null)}}>{step===steps.length-1?"Try a question":"Next"}</button></div></section>}
    {step===steps.length&&<section className="nc-quiz"><p className="nc-eyebrow">QUICK CHECK</p><h2>{lesson.q}</h2><div className="nc-options">{lesson.opts?.map((opt,i)=><button key={opt} className={"nc-option "+(choice===i?"selected":"")} onClick={()=>setChoice(i)}>{opt}</button>)}</div>{choice!==null&&<p className={choice===lesson.a?"nc-correct":"nc-error"}>{choice===lesson.a?"That’s right. ": "Not quite. "}{lesson.why}</p>}<button className="nc-button nc-primary" onClick={onBack}>Back to discoveries</button></section>}
    {lesson.try&&<aside className="nc-try"><p className="nc-eyebrow">TRY IT YOURSELF</p><p>{lesson.try}</p></aside>}
  </article>;
}

export default function App() {
  const [ageBand,setAgeBand]=useState<AgeBand|null>(savedAge);
  const [page,setPage]=useState<Page>("home");
  const [selected,setSelected]=useState<Lesson|null>(null);
  const [search,setSearch]=useState("");
  const [subject,setSubject]=useState("All");
  const subjects=useMemo(()=>["All",...Array.from(new Set(lessons.map(l=>l.tag)))],[ ]);
  const visible=useMemo(()=>lessons.filter(l=>(subject==="All"||l.tag===subject)&&((l.title+" "+l.intro+" "+l.tag).toLowerCase().includes(search.toLowerCase()))),[subject,search]);
  function chooseAge(v:AgeBand){setAgeBand(v);try{localStorage.setItem("ukaegbu-age-band",v)}catch{}}
  function navigate(p:Page){setSelected(null);setPage(p);window.scrollTo({top:0,behavior:"smooth"})}
  if(!ageBand)return <main className="nc-entry"><div className="nc-entry-inner"><p className="nc-eyebrow">THE UKAEGBU’S CLUB HOUSE</p><h1>A place to learn, play and wonder.</h1><p className="nc-lead">Choose your learning group to get started.</p><div className="nc-age-options"><button onClick={()=>chooseAge("explorers")}><span>05—07</span><strong>Little Explorers</strong><small>Discover the world, one question at a time.</small></button><button onClick={()=>chooseAge("innovators")}><span>09—12</span><strong>Young Innovators</strong><small>Build ideas, test them and go deeper.</small></button></div></div></main>;
  return <div className="nc-app">
    <header className="nc-header"><button className="nc-wordmark" onClick={()=>navigate("home")}>THE UKAEGBU’S <span>CLUB HOUSE</span></button><nav aria-label="Main navigation"><button className={page==="learn"?"active":""} onClick={()=>navigate("learn")}>Discover</button><button className={page==="play"?"active":""} onClick={()=>navigate("play")}>Games</button><button className={page==="ask"?"active":""} onClick={()=>navigate("ask")}>Ask</button></nav><button className="nc-age-switch" onClick={()=>{setAgeBand(null);setSelected(null)}}>{ageBand==="explorers"?"Ages 5–7":"Ages 9–12"}</button></header>
    <main className="nc-main">
      {selected?<LessonView lesson={selected} ageBand={ageBand} onBack={()=>setSelected(null)}/>:page==="home"?<section className="nc-home"><p className="nc-eyebrow">A WORLD OF CURIOSITY</p><h1>What will you<br/><em>discover today?</em></h1><p className="nc-lead">Explore ideas, learn something new, and put your knowledge to the test.</p><div className="nc-home-actions"><button className="nc-button nc-primary" onClick={()=>navigate("learn")}>Explore lessons</button><button className="nc-button nc-secondary" onClick={()=>navigate("play")}>Go to games</button></div><div className="nc-feature-grid"><button onClick={()=>navigate("learn")}><span>01</span><strong>Discover</strong><small>Stories, science, maths and more.</small></button><button onClick={()=>navigate("play")}><span>02</span><strong>Play</strong><small>Think ahead, solve and compete.</small></button><button onClick={()=>navigate("ask")}><span>03</span><strong>Ask</strong><small>Talk through a question with your guide.</small></button></div></section>
      :page==="learn"?<section className="nc-discover"><p className="nc-eyebrow">THE LEARNING LIBRARY</p><h1>Choose a discovery.</h1><div className="nc-filters"><label className="nc-sr" htmlFor="nc-search">Search lessons</label><input id="nc-search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search a topic…"/><label className="nc-sr" htmlFor="nc-subject">Filter by subject</label><select id="nc-subject" value={subject} onChange={e=>setSubject(e.target.value)}>{subjects.map(s=><option key={s}>{s}</option>)}</select></div><div className="nc-lesson-grid">{visible.map(l=><button className="nc-card" key={l.id} onClick={()=>{setSelected(l);window.scrollTo(0,0)}}>{l.img&&<img src={l.img} alt="" loading="lazy"/>}<span>{l.tag}</span><strong>{l.title}</strong><small>{l.intro}</small><b>Open discovery</b></button>)}</div>{visible.length===0&&<p className="nc-muted">No lessons match that search. Try another word.</p>}</section>
      :page==="play"?<section className="nc-games"><p className="nc-eyebrow">THE GAME ROOM</p><h1>Play with purpose.</h1><p className="nc-lead">Take a break, practise strategy and challenge yourself.</p><Suspense fallback={<Loading/>}><GameArcade ageBand={ageBand==="explorers"?"5–7":"9–12"} onGuide={()=>navigate("ask")}/></Suspense></section>
      :<Tutor ageBand={ageBand}/>}
    </main><footer className="nc-footer"><span>THE UKAEGBU’S CLUB HOUSE</span><button onClick={()=>{try{localStorage.removeItem("ukaegbu-age-band")}catch{}setAgeBand(null)}}>Change learning group</button></footer>
  </div>;
}
