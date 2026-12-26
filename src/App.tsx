import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { lessons, funFacts } from "./content";
import { ageGuides, videos } from "./age-content";
import { topicVocabulary } from "./vocabulary";
import { playChime } from "./sounds";
import ChatDock from "./ChatDock";
import TopicReadAloud from "./TopicReadAloud";
import DiscoveryConstellation from "./DiscoveryConstellation";
import PhaseThreePathways from "./PhaseThreePathways";
const ClubHouseRive = lazy(() => new Promise<typeof import("./ClubHouseRive")>((resolve) => {
  const load = () => { void import("./ClubHouseRive").then(resolve); };
  const scheduleIdle = (window as Window & { requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number }).requestIdleCallback;
  if (scheduleIdle) scheduleIdle.call(window, load, { timeout: 1200 });
  else window.setTimeout(load, 350);
}));
import { Glass, type GlassOptics } from "@samasante/liquid-glass";
import "./new-clubhouse.css";
import "./clubhouse-motion.css";
import "./design-system.css";
import "./clubhouse-experience.css";
import "./phase-two-experience.css";
import "./phase-two-finish.css";
import "./clubhouse-visual-redesign.css";
import "./phase-three-experience.css";

type AgeBand = "explorers" | "innovators";
type Page = "home" | "learn" | "play" | "ask";
type Lesson = (typeof lessons)[number];
const GameWorlds = lazy(() => import("./GameWorlds"));
const WaterCycleModel = lazy(() => import("./WaterCycleModel"));
const AuthPanel = lazy(() => import("./AuthPanel"));
const NAV_GLASS: Partial<GlassOptics> = { mapSize: 256, depth: 0.22, curvature: 0.34, strength: 0.16, dispersion: 0.18, bend: 0.28, bendWidth: 0.08, frost: 2.2, brightness: 0.12, specular: 1.15, sheen: 0.85, sheenWidth: 2, glow: 0.18, clipToShape: true, softEdge: true };

function savedAge(): AgeBand | null {
  try { const v = localStorage.getItem("ukaegbu-age-band"); return v === "explorers" || v === "innovators" ? v : null; }
  catch { return null; }
}
function Loading() { return <div className="nc-loading nc-loading-skeleton" role="status" aria-label="Loading the Club House"><span/><span/><span/></div>; }
function GameLoading() { return <div className="nc-game-loading" role="status" aria-label="Preparing the game worlds"><div className="nc-game-loading-art"/><div className="nc-game-loading-copy"><i/><i/><i/></div><span>Preparing your worlds…</span></div>; }
function CursorRing(){const ref=useRef<HTMLSpanElement>(null);useEffect(()=>{const el=ref.current;if(!el||window.matchMedia('(pointer: coarse)').matches||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;let frame=0;const move=(e:PointerEvent)=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{if(!el)return;el.style.transform=`translate3d(${e.clientX}px,${e.clientY}px,0) translate(-50%,-50%)`;el.style.opacity='1';const target=e.target as HTMLElement|null;el.classList.toggle('is-hovering',!!target?.closest('button,a,input,select,textarea,[role=button]'))})};const hide=()=>{if(el)el.style.opacity='0'};window.addEventListener('pointermove',move,{passive:true});window.addEventListener('blur',hide);return()=>{cancelAnimationFrame(frame);window.removeEventListener('pointermove',move);window.removeEventListener('blur',hide)}},[]);return <span ref={ref} className="nc-cursor-ring" aria-hidden="true"/>;}
function RollLetters({text}:{text:string}){return <span className="nc-letter-roll" aria-label={text}>{Array.from(text).map((char,i)=><span aria-hidden="true" key={i} style={{'--letter-index':i} as React.CSSProperties}>{char===' '?'\u00a0':char}</span>)}</span>}
function loadCompleted(band:AgeBand){try{const value=JSON.parse(localStorage.getItem(`ukaegbu-completed-${band}`)||"[]");return Array.isArray(value)?value.filter((x):x is string=>typeof x==="string"):[]}catch{return []}}
function loadSavedLessons(){try{const value=JSON.parse(localStorage.getItem("ukaegbu-saved-lessons")||"[]");return Array.isArray(value)?value.filter((x):x is string=>typeof x==="string"):[]}catch{return []}}

type DictionaryEntry = {
  word: string;
  phonetic?: string;
  phonetics?: { text?: string; audio?: string }[];
  meanings?: { partOfSpeech: string; definitions: { definition: string; example?: string }[] }[];
};
type DictionarySuggestion = { word: string; score?: number };

function DictionaryLookup({ ageBand }: { ageBand: AgeBand }) {
  const [word, setWord] = useState("");
  const [entry, setEntry] = useState<DictionaryEntry | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [suggestions, setSuggestions] = useState<DictionarySuggestion[]>([]);
  const [typingSuggestions, setTypingSuggestions] = useState<DictionarySuggestion[]>([]);
  const [speaking, setSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => () => {
    audioRef.current?.pause();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  useEffect(() => {
    const term = normalizeWord(word);
    if (term.length < 3 || !/^[a-z]+(?:['-][a-z]*)*$/.test(term)) { setTypingSuggestions([]); return; }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch("https://api.datamuse.com/words?sp=" + encodeURIComponent(term) + "&max=5", { headers: { Accept: "application/json" }, signal: controller.signal });
        if (!response.ok) return;
        const candidates = await response.json() as DictionarySuggestion[];
        setTypingSuggestions(Array.isArray(candidates) ? candidates.filter(item => typeof item.word === "string" && /^[a-z]+(?:['-][a-z]+)*$/i.test(item.word) && item.word.toLowerCase() !== term).slice(0,4) : []);
      } catch (cause) { if (!(cause instanceof DOMException && cause.name === "AbortError")) setTypingSuggestions([]); }
    }, 320);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [word]);

  function normalizeWord(value: string) {
    return value.trim().toLowerCase().replace(/[’‘]/g, "'");
  }

  async function lookupWord(rawTerm: string) {
    const term = normalizeWord(rawTerm);
    if (!/^[a-z]+(?:['-][a-z]+)*$/.test(term) || term.length > 40) {
      setError("Enter one English word. Apostrophes and hyphens are welcome inside a word, for example don't or mother-in-law.");
      setSuggestions([]);
      return;
    }
    setWord(rawTerm);
    setBusy(true);
    setError("");
    setSuggestions([]);
    setTypingSuggestions([]);
    setEntry(null);
    try {
      const key = "clubhouse-dictionary-v1:" + term;
      let data: DictionaryEntry[] | null = null;
      try {
        const cached = localStorage.getItem(key);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed.saved > Date.now() - 86400000 && Array.isArray(parsed.data)) data = parsed.data;
        }
      } catch {}

      if (!data) {
        const response = await fetch("https://api.dictionaryapi.dev/api/v2/entries/en/" + encodeURIComponent(term), {
          headers: { Accept: "application/json" },
          signal: AbortSignal.timeout(10000),
        });
        if (response.ok) {
          data = await response.json() as DictionaryEntry[];
        } else {
          // Independent Wiktionary fallback broadens coverage for inflections,
          // contractions, compounds and less common vocabulary.
          const wikiResponse = await fetch(
            "https://en.wiktionary.org/api/rest_v1/page/definition/" + encodeURIComponent(term),
            { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(9000) },
          );
          if (wikiResponse.ok) {
            const wiki = await wikiResponse.json() as Record<string, Array<{ partOfSpeech?: string; definitions?: Array<{ definition?: string; examples?: string[] }> }>>;
            const meanings = (wiki.en || []).map(group => ({
              partOfSpeech: group.partOfSpeech || "meaning",
              definitions: (group.definitions || []).map(item => ({
                definition: (item.definition || "").replace(/<[^>]*>/g, "").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&"),
                example: item.examples?.[0]?.replace(/<[^>]*>/g, ""),
              })).filter(item => item.definition),
            })).filter(group => group.definitions.length);
            if (meanings.length) data = [{ word: term, meanings }];
          }
          if (!data) {
            try {
              const correctionResponse = await fetch(
                "https://api.datamuse.com/words?sp=" + encodeURIComponent(term.replace(/['-]/g, "")) + "&max=8&md=d",
                { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(6000) },
              );
              if (correctionResponse.ok) {
                const candidates = await correctionResponse.json() as DictionarySuggestion[];
                setSuggestions(Array.isArray(candidates) ? candidates.filter(item =>
                  typeof item.word === "string" && /^[a-z]+(?:['-][a-z]+)*$/i.test(item.word) && item.word.toLowerCase() !== term
                ).slice(0, 6) : []);
              }
            } catch {}
            throw new Error("We couldn't find “" + term + "” in either dictionary. Check the spelling or try a simpler form.");
          }
        }
        if (!Array.isArray(data) || !data.length) throw new Error("No definition was found for that word.");
        try { localStorage.setItem(key, JSON.stringify({ saved: Date.now(), data })); } catch {}
      }
      setEntry(data[0]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "The dictionary could not be reached.");
    } finally {
      setBusy(false);
    }
  }

  async function lookup(event: React.FormEvent) {
    event.preventDefault();
    await lookupWord(word);
  }

  function speakWithDeviceVoice(text: string) {
    if (!("speechSynthesis" in window)) return false;
    const synth = window.speechSynthesis; synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices().filter(voice => /^en([_-]|$)/i.test(voice.lang));
    const preferred = voices.find(voice => /samantha|ava|serena|moira|tessa|karen|fiona|zoe|susan|victoria|sonia|google uk english female/i.test(voice.name)) || voices.find(voice => /enhanced|premium/i.test(voice.name)) || voices.find(voice => /^en-GB/i.test(voice.lang)) || voices[0];
    if (preferred) { utterance.voice = preferred; utterance.lang = preferred.lang; } else utterance.lang = "en-GB";
    utterance.rate = ageBand === "explorers" ? 0.9 : 0.96; utterance.pitch = 1.04;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => { setSpeaking(false); setError("Speech playback is unavailable on this device right now."); };
    synth.speak(utterance); return true;
  }

  function stopSpeaking() {
    audioRef.current?.pause();
    if (audioRef.current) audioRef.current.currentTime = 0;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(false);
  }

  async function pronounce() {
    if (!entry) return;
    if (speaking) { stopSpeaking(); return; }
    setSpeaking(true);
    setError("");
    let geminiUnavailable = false;
    try {
      let session = "guest";
      try { session = sessionStorage.getItem("clubhouse-guide-session") || crypto.randomUUID(); sessionStorage.setItem("clubhouse-guide-session", session); } catch {}
      const response = await fetch("/api/v1/voice", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "audio/wav", "X-Clubhouse-Session": session },
        signal: AbortSignal.timeout(70000),
        body: JSON.stringify({ text: entry.word, ageBand: ageBand === "explorers" ? "5–7" : "9–12" })
      });
      if (!response.ok) throw new Error("Gemini pronunciation is temporarily unavailable.");
      const blob = await response.blob();
      if (!blob.size || !blob.type.includes("audio")) throw new Error("The pronunciation service returned invalid audio.");
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => { URL.revokeObjectURL(url); if (audioRef.current === audio) audioRef.current = null; setSpeaking(false); };
      audio.onerror = () => { URL.revokeObjectURL(url); if (audioRef.current === audio) audioRef.current = null; setSpeaking(false); setError("The generated pronunciation could not be played on this device."); };
      await audio.play();
      return;
    } catch {
      geminiUnavailable = true;
    }
    const source = entry.phonetics?.find(p => p.audio)?.audio;
    if (source) {
      try {
        const audio = new Audio(source.startsWith("//") ? "https:" + source : source);
        audioRef.current = audio;
        audio.onended = () => { audioRef.current = null; setSpeaking(false); };
        audio.onerror = () => { audioRef.current = null; if (!speakWithDeviceVoice(entry.word)) setSpeaking(false); };
        await audio.play();
        if (geminiUnavailable) setError("Gemini pronunciation is unavailable. Playing the dictionary recording instead.");
        return;
      } catch { audioRef.current = null; }
    }
    if ("speechSynthesis" in window) {
      try {
        if (!speakWithDeviceVoice(entry.word)) throw new Error("Speech is unavailable.");
        if (geminiUnavailable) setError("Gemini pronunciation is unavailable. Using your device's English voice instead.");
      } catch { setSpeaking(false); setError("Pronunciation is not available on this device right now."); }
    } else {
      setSpeaking(false);
      setError("Pronunciation is not available in this browser right now.");
    }
  }

  return <section className="nc-dictionary" aria-label="Dictionary and pronunciation">
    <div className="nc-dictionary-heading"><div><p className="nc-eyebrow">WORD EXPLORER</p><h2>Dictionary & pronunciation</h2><p>Look up words with apostrophes, fix spelling, hear clear pronunciation and practise speaking.</p></div><span className="nc-dictionary-mark" aria-hidden="true">Aa</span></div>
    <form className="nc-dictionary-search" onSubmit={lookup}>
      <label className="nc-sr" htmlFor="nc-dictionary-word">Look up an English word</label>
      <input id="nc-dictionary-word" value={word} onChange={e => { setWord(e.target.value); setSuggestions([]); }} maxLength={40} placeholder="Try ‘don't’, ‘children’s’ or ‘beautiful’…" autoComplete="off" autoCapitalize="none" spellCheck />
      <button type="submit" disabled={busy || !word.trim()}>{busy ? "Looking…" : "Look up"}</button>
    </form>
    {typingSuggestions.length > 0 && !busy && <div className="nc-dictionary-suggestions nc-dictionary-live-suggestions" aria-label="Spelling suggestions while typing" aria-live="polite"><span>Suggestions</span>{typingSuggestions.map(item => <button type="button" key={item.word} onClick={() => void lookupWord(item.word)}>{item.word}</button>)}</div>}
    {error && <p className="nc-dictionary-error" role="status">{error}</p>}
    {suggestions.length > 0 && <div className="nc-dictionary-suggestions" aria-label="Spelling suggestions">
      <span>Did you mean?</span>
      {suggestions.map(item => <button type="button" key={item.word} disabled={busy} onClick={() => void lookupWord(item.word)}>{item.word}</button>)}
    </div>}
    {entry && <div className="nc-dictionary-result" aria-live="polite">
      <div className="nc-dictionary-wordline"><div><h3>{entry.word}</h3><span>{entry.phonetic || entry.phonetics?.find(p => p.text)?.text || "Pronunciation guide"}</span></div>
        <button type="button" onClick={() => void pronounce()} aria-label={speaking ? "Stop pronunciation" : "Hear " + entry.word + " pronounced"}>{speaking ? "Stop speaking" : "Hear pronunciation"}</button>
      </div>
      {entry.meanings?.slice(0, 3).map((meaning, i) => <div className="nc-dictionary-meaning" key={meaning.partOfSpeech + i}><b>{meaning.partOfSpeech}</b><ol>{meaning.definitions.slice(0, 2).map((definition, j) => <li key={j}>{definition.definition}{definition.example && <em>“{definition.example}”</em>}</li>)}</ol></div>)}
    </div>}
    <div className="nc-dictionary-foot"><span>Definitions: Free Dictionary API and Wiktionary. Spelling suggestions: Datamuse. Pronunciation uses dictionary audio or an available English device voice.</span><a className="nc-pen-underline" href={"https://www.oxfordlearnersdictionaries.com/search/english/?q=" + encodeURIComponent(normalizeWord(word) || "")} target="_blank" rel="noreferrer">Check Oxford Learner’s Dictionaries ↗</a></div>
  </section>;
}

function LessonView({lesson,onBack,ageBand,completed,onComplete}:{lesson:Lesson;onBack:()=>void;ageBand:AgeBand;completed:boolean;onComplete:()=>void}) {
  const [step,setStep]=useState(0);const [choice,setChoice]=useState<number|null>(null);
  const guideKey:Record<string,string>={electricity:"circuit",engineering:"machines",forces:"machines"};
  const ageGuide=ageGuides[guideKey[lesson.id]||lesson.id]?.[ageBand==="explorers"?"little":"older"];
  const steps=ageGuide?.steps||lesson.steps||[];
  const intro=ageGuide?.intro||lesson.intro;
  const question=ageGuide?.q||lesson.q;
  const options=ageGuide?.opts||lesson.opts;
  const answer=ageGuide?.a??lesson.a;
  const explanation=ageGuide?.why||lesson.why;
  const activity=ageGuide?.try||lesson.try;
  const video=videos[lesson.id];
  const keyVocabulary=topicVocabulary[lesson.id]||[];
  const narration=[lesson.title,intro,...steps.flatMap(([heading,body])=>[heading,body]),"Try it yourself",activity,funFacts[lesson.id]].filter((part):part is string=>Boolean(part)).join(". ");
  return <article className="nc-lesson" data-age-band={ageBand}>
    <button className="nc-back" onClick={onBack}>← Back to discoveries</button>
    <DictionaryLookup ageBand={ageBand}/>
    <p className="nc-eyebrow">{lesson.tag} · {ageBand==="explorers"?"AGES 5–7":"AGES 9–12"}</p><h1>{lesson.title}</h1><p className="nc-lead">{intro}</p>
    <TopicReadAloud text={narration} ageBand={ageBand==="explorers"?"5–7":"9–12"}/>
    {(lesson.id === "water" || lesson.id === "weather") && <Suspense fallback={<div className="nc-loading">Preparing the 3D water-cycle model…</div>}><WaterCycleModel/></Suspense>}
    <button className="nc-button nc-secondary nc-lesson-guide-cta" type="button" onClick={()=>window.dispatchEvent(new CustomEvent("clubhouse-prefill-question",{detail:`Help me understand ${lesson.title}. Give me one age-appropriate explanation and a fun fact.`}))}>Ask the Guide about this lesson</button>
    {lesson.img&&<img className="nc-lesson-image" src={lesson.img} alt="" loading="lazy" onError={e=>{e.currentTarget.hidden=true}}/>}
    {funFacts[lesson.id]&&<aside className="nc-fun-fact"><span>ONE MORE THING</span><p>{funFacts[lesson.id]}</p></aside>}
    {keyVocabulary.length>0&&<section className="nc-vocabulary" aria-label="Key words for this lesson"><p className="nc-eyebrow">WORDS TO KNOW</p><h2>Build your vocabulary</h2><div>{keyVocabulary.map(item=><article key={item.term}><strong>{item.term}</strong><p>{ageBand==="explorers"?item.little:item.older}</p></article>)}</div></section>}
    <div className="nc-step-count">{step<steps.length?`PART ${step+1} OF ${steps.length}`:"QUICK CHECK"}</div>
    {steps[step]&&<section className="nc-step"><h2>{steps[step][0]}</h2><p>{steps[step][1]}</p><div className="nc-step-actions"><button className="nc-button nc-secondary" disabled={step===0} onClick={()=>setStep(s=>s-1)}>Previous</button><button className="nc-button nc-primary" onClick={()=>{setStep(s=>Math.min(s+1,steps.length));setChoice(null)}}>{step===steps.length-1?"Try a question":"Next"}</button></div></section>}
    {step===steps.length&&<section className="nc-quiz"><p className="nc-eyebrow">QUICK CHECK</p><h2>{question}</h2><div className="nc-options">{options?.map((opt,i)=><button key={opt} className={"nc-option nc-square-fill "+(choice===i?"selected nc-selection-hop":"")} aria-pressed={choice===i} onClick={()=>{setChoice(i);playChime(i===answer?"success":"tap");}}>{opt}</button>)}</div>{choice!==null&&<div className="nc-solution" aria-live="polite"><p className={choice===answer?"nc-correct":"nc-error"}>{choice===answer?"Correct. Well done.":"Let's work it out together."}</p><h3>Answer and working</h3><p><strong>Your answer:</strong> {options?.[choice]||"No answer selected."}</p><p><strong>Correct answer:</strong> {options?.[answer]||"See the explanation below."}</p><p><strong>Working:</strong> {explanation}</p><p className="nc-solution-next">{ageBand==="explorers"?"Say the key idea aloud and tell someone what clue helped you.":"Try writing a similar question and solve it using the same reasoning."}</p></div>}<button className="nc-button nc-primary" onClick={()=>{playChime("success");onComplete();}} disabled={choice!==answer||completed}>{completed?"Discovery completed":"Mark discovery complete"}</button><button className="nc-button nc-secondary" onClick={()=>{setStep(0);setChoice(null)}}>Review the lesson</button></section>}
    {activity&&<aside className="nc-try"><p className="nc-eyebrow">TRY IT YOURSELF</p><p>{activity}</p></aside>}
    {video&&<aside className="nc-video-resource"><span>WATCH A RELATED EXPLAINER</span>{video.id&&<div className="nc-video-frame"><iframe src={"https://www.youtube-nocookie.com/embed/"+video.id+"?rel=0"} title={video.title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/></div>}<a className="nc-pen-underline" href={video.url} target="_blank" rel="noreferrer">{video.title} · {video.provider} ↗</a><small>{video.note}</small><small className="nc-video-task">As you watch: listen for one new idea, then tell the Guide what you learned.</small></aside>}
    <details className="nc-sources nc-plus-cross"><summary>Sources and further reading</summary><p>{ageGuide?.src||lesson.src||"Learning library reference material."}</p></details>
  </article>;
}

export default function App() {
  const [authenticated,setAuthenticated]=useState(false);
  const [ageBand,setAgeBand]=useState<AgeBand|null>(null);
  const [page,setPage]=useState<Page>("home");
  const [selected,setSelected]=useState<Lesson|null>(null);
  const [search,setSearch]=useState("");
  const [subject,setSubject]=useState("All");
  const [completed,setCompleted]=useState<string[]>(()=>loadCompleted(savedAge()||"explorers"));
  const [savedLessons,setSavedLessons]=useState<string[]>(()=>loadSavedLessons());
  const [accountOpen,setAccountOpen]=useState(false);
  useEffect(()=>{
    const move=(event:PointerEvent)=>{
      if(event.pointerType==="touch")return;
      const card=(event.target as HTMLElement|null)?.closest<HTMLElement>(".nc-card.nc-lift-tilt");
      if(!card)return;
      const rect=card.getBoundingClientRect();
      if(!rect.width||!rect.height)return;
      const x=(event.clientX-rect.left)/rect.width-.5;
      const y=(event.clientY-rect.top)/rect.height-.5;
      card.style.setProperty("--club-tilt-x",`${(x*5).toFixed(2)}deg`);
      card.style.setProperty("--club-tilt-y",`${(-y*5).toFixed(2)}deg`);
    };
    const reset=(event:PointerEvent)=>{
      const card=(event.target as HTMLElement|null)?.closest<HTMLElement>(".nc-card.nc-lift-tilt");
      if(card&&!card.contains(event.relatedTarget as Node|null)){
        card.style.removeProperty("--club-tilt-x");
        card.style.removeProperty("--club-tilt-y");
      }
    };
    document.addEventListener("pointermove",move,{passive:true});
    document.addEventListener("pointerout",reset,{passive:true});
    return()=>{document.removeEventListener("pointermove",move);document.removeEventListener("pointerout",reset)};
  },[]);
  const subjects=useMemo(()=>["All",...Array.from(new Set(lessons.map(l=>l.tag)))],[ ]);
  const normalizedSearch=search.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9\s-]/g," ").replace(/\s+/g," ").trim();
  const visible=useMemo(()=>lessons.filter(l=>{
    if(subject!=="All"&&l.tag!==subject)return false;
    if(!normalizedSearch)return true;
    const haystack=(l.title+" "+l.intro+" "+l.tag+" "+l.id).normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/-/g," ");
    return normalizedSearch.split(" ").every(term=>haystack.includes(term));
  }),[subject,normalizedSearch]);
  function chooseAge(v:AgeBand){setAgeBand(v);setPage("home");setSelected(null);setCompleted(loadCompleted(v));try{localStorage.setItem("ukaegbu-age-band",v)}catch{}}
  function completeLesson(id:string){const next=completed.includes(id)?completed:[...completed,id];setCompleted(next);try{localStorage.setItem(`ukaegbu-completed-${ageBand||"explorers"}`,JSON.stringify(next))}catch{}}
  function toggleSavedLesson(id:string){const next=savedLessons.includes(id)?savedLessons.filter(item=>item!==id):[...savedLessons,id];setSavedLessons(next);try{localStorage.setItem("ukaegbu-saved-lessons",JSON.stringify(next))}catch{}}
  function navigate(p:Page){setSelected(null);setPage(p);window.scrollTo({top:0,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})}
  if(!authenticated)return <Suspense fallback={<Loading/>}><AuthPanel fullPage onAuthenticated={()=>setAuthenticated(true)}/></Suspense>;
  if(!ageBand)return <main className="nc-entry"><div className="nc-entry-inner"><p className="nc-eyebrow">THE UKAEGBU’S CLUB HOUSE</p><h1>A place to learn, play and wonder.</h1><p className="nc-lead">Choose your learning group to get started.</p><div className="nc-age-options"><button onClick={()=>chooseAge("explorers")}><span>05—07</span><strong>Little Explorers</strong><small>Discover the world, one question at a time.</small></button><button onClick={()=>chooseAge("innovators")}><span>09—12</span><strong>Young Innovators</strong><small>Build ideas, test them and go deeper.</small></button></div></div></main>;
  return <div className="nc-app" data-age-band={ageBand} data-page={selected ? "lesson" : page}><CursorRing/>
    <a className="nc-skip" href="#main-content">Skip to content</a><Glass className="nc-header-glass" optics={NAV_GLASS} style={{position:"sticky",top:0,zIndex:30,background:"rgba(247,251,247,.24)",borderRadius:0}}><header className="nc-header"><button className="nc-wordmark nc-arrow-relay" onClick={()=>navigate("home")}>THE UKAEGBU’S <span><RollLetters text="CLUB HOUSE"/></span></button><button className="nc-age-switch" onClick={()=>{setAgeBand(null);setSelected(null)}}>{ageBand==="explorers"?"Ages 5–7":"Ages 9–12"}</button></header></Glass>
    <main className="nc-main" id="main-content">
      {selected?<LessonView lesson={selected} ageBand={ageBand} completed={completed.includes(selected.id)} onComplete={()=>completeLesson(selected.id)} onBack={()=>setSelected(null)}/>:page==="home"?<section className="nc-home"><p className="nc-eyebrow">{ageBand==="explorers"?"LITTLE EXPLORERS · AGES 5–7":"YOUNG INNOVATORS · AGES 9–12"}</p><h1>{ageBand==="explorers"?<>What will you<br/><em>discover today?</em></>:<>What will you<br/><em>make possible?</em></>}</h1><p className="nc-lead">{ageBand==="explorers"?"Follow your questions, discover how the world works and build confidence one small adventure at a time.":"Investigate bigger questions, connect ideas across subjects and turn what you learn into something you can test, design or build."}</p><div className="nc-home-hero"><div className="nc-home-hero-copy"><Suspense fallback={<span className="nc-rive-fallback" aria-hidden="true"/>}><ClubHouseRive className="nc-home-rive" label="An animated discovery symbol"/></Suspense><span>{ageBand==="explorers"?"YOUR NEXT LITTLE ADVENTURE":"YOUR NEXT BIG IDEA"}</span><strong>{ageBand==="explorers"?"Look closely. Ask why. Find out.":"Question it. Connect it. Create it."}</strong><p>{ageBand==="explorers"?"Explore clear explanations, real-world pictures, read-aloud lessons and playful challenges made for growing minds.":"Explore deeper explanations, practical investigations, real-world examples and strategy challenges that reward independent thinking."}</p><button className="nc-button nc-primary" onClick={()=>navigate("learn")}>Start exploring</button></div><DiscoveryConstellation ageBand={ageBand}/></div><div className="nc-progress"><div><span>YOUR DISCOVERIES</span><b>{completed.length} / {lessons.length} completed</b></div><div className="nc-progress-track nc-tracing-line"><span style={{width:`${Math.min(100,completed.length/lessons.length*100)}%`}}/></div></div>{savedLessons.length>0&&<section className="nc-saved-section" aria-label="Saved discoveries"><div className="nc-saved-heading"><div><p className="nc-eyebrow">YOUR LITTLE LIBRARY</p><h2>Saved for later</h2></div><span>{savedLessons.length} saved</span></div><div className="nc-saved-list">{lessons.filter(item=>savedLessons.includes(item.id)).map(item=><article className="nc-saved-item" key={item.id}><button type="button" className="nc-saved-open" onClick={()=>{setSelected(item);window.scrollTo({top:0,behavior:"smooth"})}}><span>{item.tag}</span><strong>{item.title}</strong><small>{completed.includes(item.id)?"Completed":"Ready when you are"}</small></button><button type="button" className="nc-save-button is-saved" aria-label={`Remove ${item.title} from saved discoveries`} title="Remove saved discovery" onClick={()=>toggleSavedLesson(item.id)}>♥</button></article>)}</div></section>}<div className="nc-home-actions"><button className="nc-button nc-primary" onClick={()=>navigate("learn")}>Explore lessons</button><button className="nc-button nc-secondary" onClick={()=>navigate("play")}>Go to games</button></div><PhaseThreePathways ageBand={ageBand}/><div className="nc-feature-grid"><button onClick={()=>navigate("learn")}><span>01</span><strong>Discover</strong><small>Stories, science, maths and more.</small></button><button onClick={()=>navigate("play")}><span>02</span><strong>Games Arcade</strong><small>Chess, word play and strategy worlds.</small></button><button onClick={()=>navigate("ask")}><span>03</span><strong>Ask</strong><small>Talk through a question with your guide.</small></button></div></section>
      :page==="learn"?<section className="nc-discover"><p className="nc-eyebrow">{ageBand==="explorers"?"A FRIENDLY PLACE TO START":"THE IDEAS & INVESTIGATION LIBRARY"}</p><h1>{ageBand==="explorers"?"What shall we explore?":"Choose a question worth investigating."}</h1><p className="nc-lead">{ageBand==="explorers"?"Pick a topic, discover something surprising and practise explaining it in your own words.":"Move beyond the first explanation: compare evidence, connect subjects and test your understanding with practical challenges."}</p><div className="nc-filters"><label className="nc-sr" htmlFor="nc-search">Search lessons by topic, subject or keyword</label><input id="nc-search" type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search topics, ideas or keywords…" autoComplete="off"/><label className="nc-sr" htmlFor="nc-subject">Filter by subject</label><select id="nc-subject" value={subject} onChange={e=>setSubject(e.target.value)}>{subjects.map(s=><option key={s}>{s}</option>)}</select></div><p className="nc-result-count" aria-live="polite" aria-atomic="true">{visible.length} {visible.length===1?"discovery":"discoveries"}{subject!=="All"?" in "+subject.toLowerCase():""}{normalizedSearch?" matching “"+search.trim()+"”":""}</p><div className="nc-lesson-grid">{visible.map(l=><article className="nc-card nc-lift-tilt" key={l.id}
        onPointerMove={event=>{if(event.pointerType==="touch"||!window.matchMedia("(hover: hover) and (pointer: fine)").matches||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;const rect=event.currentTarget.getBoundingClientRect();const x=(event.clientX-rect.left)/rect.width-.5;const y=(event.clientY-rect.top)/rect.height-.5;event.currentTarget.style.setProperty("--club-tilt-x",`${x*3.2}deg`);event.currentTarget.style.setProperty("--club-tilt-y",`${-y*3.2}deg`)}}
        onPointerLeave={event=>{event.currentTarget.style.removeProperty("--club-tilt-x");event.currentTarget.style.removeProperty("--club-tilt-y")}}><button type="button" className="nc-card-open" onClick={()=>{setSelected(l);window.scrollTo({top:0,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})}}>{l.img&&<img src={l.img} alt="" loading="lazy" onError={e=>{e.currentTarget.hidden=true}}/>}<span>{l.tag}</span><strong>{l.title}</strong><small>{l.intro}</small><b>{completed.includes(l.id)?"Completed":"Open discovery"}</b></button><button type="button" className={`nc-save-button ${savedLessons.includes(l.id)?"is-saved":""}`} aria-label={savedLessons.includes(l.id)?`Remove ${l.title} from saved discoveries`:`Save ${l.title} for later`} aria-pressed={savedLessons.includes(l.id)} onClick={()=>toggleSavedLesson(l.id)}>{savedLessons.includes(l.id)?"♥":"♡"}</button></article>)}</div>{visible.length===0&&<section className="nc-empty-state" role="status"><span className="nc-empty-mark" aria-hidden="true">?</span><h2>No discoveries found</h2><p>Try a shorter search, another keyword or a different subject. Your learning library is still here.</p><div><button className="nc-button nc-primary" type="button" onClick={()=>{setSearch("");setSubject("All")}}>Show all discoveries</button><button className="nc-button nc-secondary" type="button" onClick={()=>setSearch("")} disabled={!search}>Clear search</button></div></section>}</section>
      :page==="play"?<section className="nc-games"><p className="nc-eyebrow">{ageBand==="explorers"?"THE PLAY & DISCOVERY ROOM":"THE STRATEGY & DESIGN ARENA"}</p><h1>{ageBand==="explorers"?"Play, notice and learn.":"Think ahead. Make a move. Learn from it."}</h1><p className="nc-lead">{ageBand==="explorers"?"Try a friendly challenge, practise taking turns and spot patterns as you play.":"Build strategic thinking through chess, word construction and a city-building money challenge. Every move is a chance to explain your reasoning."}</p><Suspense fallback={<GameLoading/>}><GameWorlds ageBand={ageBand==="explorers"?"5–7":"9–12"} onGuide={(question)=>window.dispatchEvent(new CustomEvent("clubhouse-prefill-question",{detail:question}))}/></Suspense></section>
      :<section className="nc-ask-page"><p className="nc-eyebrow">YOUR LEARNING COMPANION</p><h1>{ageBand==="explorers"?"What would you like to find out?":"What are you curious enough to investigate?"}</h1><p className="nc-lead">{ageBand==="explorers"?"Ask the Guide to explain a new word, tell you why something happens or help you understand a lesson step by step.":"Ask for a deeper explanation, a worked example, a counter-argument or a project idea. The Guide can use the lesson or game you are viewing as context."}</p><button className="nc-button nc-primary" onClick={()=>window.dispatchEvent(new Event("clubhouse-open-guide"))}>Start a conversation</button></section>}
    </main>{accountOpen&&<Suspense fallback={<Loading/>}><AuthPanel onClose={()=>setAccountOpen(false)} onSignedOut={()=>{setAccountOpen(false);setAuthenticated(false);setAgeBand(null);setSelected(null);setPage("home")}}/></Suspense>}<div className="nc-quick-nav"><nav id="nc-quick-nav-panel" className="nc-quick-nav-panel" aria-label="Primary navigation"><button className={page==="home"&&!selected?"active":""} aria-current={page==="home"&&!selected?"page":undefined} onClick={()=>navigate("home")}>Home</button><button className={page==="learn"||!!selected?"active":""} aria-current={page==="learn"||!!selected?"page":undefined} onClick={()=>navigate("learn")}>Discover</button><button className={page==="play"?"active":""} aria-current={page==="play"?"page":undefined} onClick={()=>navigate("play")}>Games</button><button className={page==="ask"?"active":""} aria-current={page==="ask"?"page":undefined} onClick={()=>navigate("ask")}>Ask</button><button className={accountOpen?"active":""} aria-pressed={accountOpen} onClick={()=>setAccountOpen(true)}>Account</button></nav></div><ChatDock ageBand={ageBand} context={{pageLabel:selected ? "Lesson: "+selected.title : page==="learn" ? "Discover lessons" : page==="play" ? "Game room" : page==="ask" ? "Ask the Guide" : "Home",lessonTitle:selected?.title||"",lessonIntro:selected?.intro||"",ageBand:ageBand==="explorers"?"5–7":"9–12"}}/><footer className="nc-footer"><span>THE UKAEGBU’S CLUB HOUSE</span><button onClick={()=>{try{localStorage.removeItem("ukaegbu-age-band")}catch{}setAgeBand(null)}}>Change learning group</button></footer>
  </div>;
}
