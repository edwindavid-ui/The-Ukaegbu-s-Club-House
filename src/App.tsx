import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { lessons, funFacts } from "./content";
import { ageGuides, videos } from "./age-content";
import { topicVocabulary } from "./vocabulary";
import { playChime } from "./sounds";
import FeedbackControls from "./FeedbackControls";
import TopicReadAloud from "./TopicReadAloud";
import type { ParentProgressRecord } from "./ParentDashboard";
import SmooothyTrack from "./SmooothyTrack";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

const libraryLessons = lessons.filter((lesson, index, all) => all.findIndex(item => item.id === lesson.id) === index);
const featuredTopicIds = ["space", "animals", "plants", "engineering", "shapes"];
type TopicCardLesson = { id: string; tag: string; title: string; intro: string; img?: string };
const featuredTopics = libraryLessons.filter(lesson => featuredTopicIds.includes(lesson.id)) as unknown as TopicCardLesson[];
function moveTopicCard(event: React.PointerEvent<HTMLElement>) {
  if (event.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const card = event.currentTarget;
  const bounds = card.getBoundingClientRect();
  const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
  const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
  card.style.setProperty("--topic-rotate-y", ((x - 0.5) * 5.5).toFixed(2) + "deg");
  card.style.setProperty("--topic-rotate-x", ((0.5 - y) * 4.5).toFixed(2) + "deg");
  card.style.setProperty("--topic-pointer-x", ((x - 0.5) * -10).toFixed(2) + "px");
  card.style.setProperty("--topic-pointer-y", ((y - 0.5) * -8).toFixed(2) + "px");
}
function resetTopicCard(event: React.PointerEvent<HTMLElement>) {
  const card = event.currentTarget;
  card.style.setProperty("--topic-rotate-y", "0deg");
  card.style.setProperty("--topic-rotate-x", "0deg");
  card.style.setProperty("--topic-pointer-x", "0px");
  card.style.setProperty("--topic-pointer-y", "0px");
}
function topicFallbackImage(tag: string) {
  const value = tag.toLowerCase();
  if (/space|astronomy|planet/.test(value)) return "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1000&q=85&auto=format&fit=crop";
  if (/animal|ecology|nature|biology|health/.test(value)) return "https://images.unsplash.com/photo-1472396961693-142e6e269027?w=1000&q=85&auto=format&fit=crop";
  if (/engineering|comput|technology/.test(value)) return "https://images.unsplash.com/photo-1581092921461-eab62e97a780?w=1000&q=85&auto=format&fit=crop";
  if (/math|measurement|shape/.test(value)) return "https://images.unsplash.com/photo-1509228468518-180dd4864904?w=1000&q=85&auto=format&fit=crop";
  return "https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=1000&q=85&auto=format&fit=crop";
}
const librarySubjects = ["Science", "Mathematics", "English", "Computing", "History & citizenship", "Geography", "Design & technology", "Financial literacy", "Creative arts", "Languages", "Health & PE"];
function optimiseCardImage(source: string, width = 760) {
  try {
    const image = new URL(source);
    if (image.hostname !== "images.unsplash.com") return source;
    image.searchParams.set("auto", "format");
    image.searchParams.set("fit", "crop");
    image.searchParams.set("w", String(width));
    image.searchParams.set("q", "80");
    return image.toString();
  } catch { return source; }
}
function subjectFor(tag: string) {
  const value = tag.toLowerCase();
  if (/financial|money|enterprise/.test(value)) return "Financial literacy";
  if (/math|data/.test(value)) return "Mathematics";
  if (/english|literacy/.test(value)) return "English";
  if (/comput|digital/.test(value)) return "Computing";
  if (/geograph|nigeria/.test(value)) return "Geography";
  if (/history|citizenship|civic/.test(value)) return "History & citizenship";
  if (/engineering|design|technology|pre-vocational/.test(value)) return "Design & technology";
  if (/music|(^|[^a-z])art([^a-z]|$)|creative/.test(value)) return "Creative arts";
  if (/language|french/.test(value)) return "Languages";
  if (/health|wellbeing|physical education/.test(value)) return "Health & PE";
  if (/science|earth|ecology|living world|materials|space|weather/.test(value)) return "Science";
  return "Science";
}


type AgeBand = "explorers" | "innovators";
type Page = "home" | "learn" | "play" | "ask" | "parent";
type Lesson = (typeof lessons)[number];
const GameWorlds = lazy(() => import("./GameWorlds"));
const TopicVisualStory = lazy(() => import("./TopicVisualStory"));
const AuthPanel = lazy(() => import("./AuthPanel"));
const ChatDock = lazy(() => import("./ChatDock"));
const LearningUniverse = lazy(() => import("./LearningUniverse"));
const PhaseThreePathways = lazy(() => import("./PhaseThreePathways"));
const ParentDashboard = lazy(() => import("./ParentDashboard"));
function playLessonFeedback(kind: "tap" | "success") {
  let soundEnabled = true;
  try {
    const preferences = JSON.parse(localStorage.getItem("ukaegbu-feedback-preferences") || "{}") as { sound?: boolean };
    soundEnabled = preferences.sound !== false;
  } catch {}
  if (soundEnabled) playChime(kind);
  window.dispatchEvent(new CustomEvent("clubhouse-feedback-action", { detail: { kind, target: document.activeElement instanceof HTMLElement ? document.activeElement : null } }));
}

function savedAge(): AgeBand | null {
  try { const v = localStorage.getItem("ukaegbu-age-band"); return v === "explorers" || v === "innovators" ? v : null; }
  catch { return null; }
}
function Loading() { return <div className="nc-loading nc-loading-skeleton" role="status" aria-label="Loading the Club House"><span/><span/><span/></div>; }
function GameLoading() { return <div className="nc-game-loading" role="status" aria-label="Preparing the game worlds"><div className="nc-game-loading-art"/><div className="nc-game-loading-copy"><i/><i/><i/></div><span>Preparing your worlds…</span></div>; }
function CursorRing(){const ref=useRef<HTMLSpanElement>(null);useEffect(()=>{const el=ref.current;if(!el||window.matchMedia('(pointer: coarse)').matches||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;let frame=0;const move=(e:PointerEvent)=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{if(!el)return;el.style.transform=`translate3d(${e.clientX}px,${e.clientY}px,0) translate(-50%,-50%)`;el.style.opacity='1';const target=e.target as HTMLElement|null;const control=target?.closest<HTMLElement>('button,a,input,select,textarea,[role=button]');el.classList.toggle('is-hovering',!!control);el.dataset.label=control?.dataset.cursorLabel||control?.getAttribute("aria-label")||"Open"})};const hide=()=>{if(el){el.style.opacity='0';el.classList.remove('is-hovering')}};window.addEventListener('pointermove',move,{passive:true});window.addEventListener('blur',hide);return()=>{cancelAnimationFrame(frame);window.removeEventListener('pointermove',move);window.removeEventListener('blur',hide)}},[]);return <span ref={ref} className="nc-cursor-ring" aria-hidden="true"/>;}
function RollLetters({text}:{text:string}){return <span className="nc-letter-roll" aria-label={text}>{Array.from(text).map((char,i)=><span aria-hidden="true" key={i} style={{'--letter-index':i} as React.CSSProperties}>{char===' '?'\u00a0':char}</span>)}</span>}
function loadCompleted(band:AgeBand){try{const value=JSON.parse(localStorage.getItem(`ukaegbu-completed-${band}`)||"[]");return Array.isArray(value)?value.filter((x):x is string=>typeof x==="string"):[]}catch{return []}}
function loadCompletedProjects(band:AgeBand){try{const value=JSON.parse(localStorage.getItem("ukaegbu-phase-three-pathways-"+band)||"[]");return Array.isArray(value)?value.filter((x):x is string=>typeof x==="string"):[]}catch{return []}}
function mergeIds(...lists:string[][]){return Array.from(new Set(lists.flat().filter((x):x is string=>typeof x==="string")))}
function loadSavedLessons(){try{const value=JSON.parse(localStorage.getItem("ukaegbu-saved-lessons")||"[]");return Array.isArray(value)?value.filter((x):x is string=>typeof x==="string"):[]}catch{return []}}

type DictionaryEntry = {
  word: string;
  phonetic?: string;
  phonetics?: { text?: string; audio?: string }[];
  meanings?: { partOfSpeech: string; definitions: { definition: string; example?: string }[] }[];
  synonyms?: string[];
  antonyms?: string[];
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
          if (parsed.saved > Date.now() - 30 * 86400000 && Array.isArray(parsed.data)) data = parsed.data;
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
      const related = await Promise.allSettled([
        fetch("https://api.datamuse.com/words?rel_syn=" + encodeURIComponent(term) + "&max=5", { signal: AbortSignal.timeout(4500) }).then(response => response.ok ? response.json() as Promise<DictionarySuggestion[]> : []),
        fetch("https://api.datamuse.com/words?rel_ant=" + encodeURIComponent(term) + "&max=5", { signal: AbortSignal.timeout(4500) }).then(response => response.ok ? response.json() as Promise<DictionarySuggestion[]> : []),
      ]);
      data[0].synonyms = related[0].status === "fulfilled" ? related[0].value.map(item => item.word).filter(Boolean).slice(0,5) : [];
      data[0].antonyms = related[1].status === "fulfilled" ? related[1].value.map(item => item.word).filter(Boolean).slice(0,5) : [];
      try { localStorage.setItem(key, JSON.stringify({ saved: Date.now(), data })); } catch {}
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
      if (!response.ok) throw new Error("The pronunciation service is temporarily unavailable.");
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
        if (geminiUnavailable) setError("The AI voice is unavailable. Playing the dictionary recording instead.");
        return;
      } catch { audioRef.current = null; }
    }
    if ("speechSynthesis" in window) {
      try {
        if (!speakWithDeviceVoice(entry.word)) throw new Error("Speech is unavailable.");
        if (geminiUnavailable) setError("The AI voice is unavailable. Using your device's English voice instead.");
      } catch { setSpeaking(false); setError("Pronunciation is not available on this device right now."); }
    } else {
      setSpeaking(false);
      setError("Pronunciation is not available in this browser right now.");
    }
  }

  return <details className="nc-dictionary"><summary className="nc-dictionary-summary"><span className="nc-eyebrow">WORD EXPLORER</span><strong>Dictionary & pronunciation</strong><span>Open word tools</span></summary><div className="nc-dictionary-body">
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
      {Boolean(entry.synonyms?.length || entry.antonyms?.length)&&<div className="nc-dictionary-related">{Boolean(entry.synonyms?.length)&&<p><b>Similar words:</b> {(entry.synonyms||[]).join(" · ")}</p>}{Boolean(entry.antonyms?.length)&&<p><b>Opposite words:</b> {(entry.antonyms||[]).join(" · ")}</p>}</div>}
    </div>}
    <div className="nc-dictionary-foot"><span>Definitions: Free Dictionary API and Wiktionary. Spelling suggestions: Datamuse. Pronunciation uses dictionary audio or an available English device voice.</span><a className="nc-pen-underline" href={"https://www.oxfordlearnersdictionaries.com/search/english/?q=" + encodeURIComponent(normalizeWord(word) || "")} target="_blank" rel="noreferrer">Check Oxford Learner’s Dictionaries ↗</a></div>
  </div></details>;
}

function LessonView({lesson,onBack,ageBand,completed,onComplete}:{lesson:Lesson;onBack:()=>void;ageBand:AgeBand;completed:boolean;onComplete:()=>void}) {
  const [step,setStep]=useState(0);const [choice,setChoice]=useState<number|null>(null);
  useEffect(()=>{setStep(0);setChoice(null)},[lesson.id,ageBand]);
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
  const lessonProgress=completed?100:step===steps.length&&choice===answer?100:Math.round(step/Math.max(1,steps.length+1)*100);
  return <article className="nc-lesson" data-age-band={ageBand}>
    <button className="nc-back" onClick={onBack}>← Back to discoveries</button>
    <p className="nc-eyebrow">{lesson.tag} · {ageBand==="explorers"?"AGES 5–7":"AGES 9–12"}</p><h1>{lesson.title}</h1><p className="nc-lead">{intro}</p>
    <div className="nc-lesson-progress" role="group" aria-label="Lesson progress"><div><span>{completed?"DISCOVERY COMPLETE":step===steps.length?"QUICK CHECK":"YOUR LEARNING JOURNEY"}</span><b>{lessonProgress}%</b></div><div className="nc-lesson-progress-track" role="progressbar" aria-label="Lesson progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={lessonProgress}><span style={{width:lessonProgress+"%"}}/></div><small>{step<steps.length?`${step} of ${steps.length} chapters explored`:choice===answer?"Quick check passed":"Quick check"}</small></div>
    <Suspense fallback={<div className="nc-loading" role="status">Preparing the interactive 3D topic model…</div>}><TopicVisualStory lessonId={lesson.id} title={lesson.title} tag={lesson.tag} image={lesson.img} ageBand={ageBand} steps={steps}/></Suspense>
    <TopicReadAloud text={narration} ageBand={ageBand==="explorers"?"5–7":"9–12"}/>
    <DictionaryLookup ageBand={ageBand}/>
    <button className="nc-button nc-secondary nc-lesson-guide-cta" type="button" onClick={()=>window.dispatchEvent(new CustomEvent("clubhouse-prefill-question",{detail:`Help me understand ${lesson.title}. Give me one age-appropriate explanation and a fun fact.`}))}>Ask the Guide about this lesson</button>
    
    {funFacts[lesson.id]&&<aside className="nc-fun-fact"><span>ONE MORE THING</span><p>{funFacts[lesson.id]}</p></aside>}
    {keyVocabulary.length>0&&<section className="nc-vocabulary" aria-label="Key words for this lesson"><p className="nc-eyebrow">WORDS TO KNOW</p><h2>Build your vocabulary</h2><div>{keyVocabulary.map(item=><article key={item.term}><strong>{item.term}</strong><p>{ageBand==="explorers"?item.little:item.older}</p></article>)}</div></section>}
    <div className="nc-step-count"><span>{step<steps.length?`PART ${step+1} OF ${steps.length}`:"QUICK CHECK"}</span><span>{String(Math.min(step+1,steps.length+1)).padStart(2,"0")} / {String(steps.length+1).padStart(2,"0")}</span></div>
    {steps.map(([heading,body],index)=><section className={"nc-step nc-step-editorial"+(index<step?" is-explored":"")} key={heading}><span className="nc-step-index">CHAPTER {String(index+1).padStart(2,"0")} · {String(steps.length).padStart(2,"0")}</span><h2>{heading}</h2><p>{body}</p><button className="nc-step-read" type="button" aria-pressed={index<step} onClick={()=>{setStep(current=>Math.max(current,index+1));setChoice(null)}}>{index<step?"Chapter explored":"Mark this chapter explored"}</button></section>)}
    {step===steps.length&&<section className="nc-quiz"><p className="nc-eyebrow">QUICK CHECK</p><h2>{question}</h2><div className="nc-options">{options?.map((opt,i)=><button data-feedback="none" key={opt} className={"nc-option nc-square-fill "+(choice===i?"selected nc-selection-hop":"")} aria-pressed={choice===i} onClick={()=>{setChoice(i);playLessonFeedback(i===answer?"success":"tap");}}><span className="nc-option-index" aria-hidden="true">{String(i+1).padStart(2,"0")}</span><span className="nc-option-label">{opt}</span></button>)}</div>{choice!==null&&<div className="nc-solution" aria-live="polite"><p className={choice===answer?"nc-correct":"nc-error"}>{choice===answer?"Correct. Well done.":"Let's work it out together."}</p><h3>Answer and working</h3><p><strong>Your answer:</strong> {options?.[choice]||"No answer selected."}</p><p><strong>Correct answer:</strong> {options?.[answer]||"See the explanation below."}</p><p><strong>Working:</strong> {explanation}</p><p className="nc-solution-next">{ageBand==="explorers"?"Say the key idea aloud and tell someone what clue helped you.":"Try writing a similar question and solve it using the same reasoning."}</p></div>}<button data-feedback="none" className="nc-button nc-primary" onClick={()=>{playLessonFeedback("success");onComplete();}} disabled={choice!==answer||completed}>{completed?"Discovery completed":"Mark discovery complete"}</button><button className="nc-button nc-secondary" onClick={()=>{setStep(0);setChoice(null)}}>Review the lesson</button></section>}
    {activity&&<aside className="nc-try"><p className="nc-eyebrow">TRY IT YOURSELF</p><p>{activity}</p></aside>}
    {video&&<aside className="nc-video-resource"><span>WATCH A RELATED EXPLAINER</span>{video.id&&<div className="nc-video-frame"><iframe src={"https://www.youtube-nocookie.com/embed/"+video.id+"?rel=0"} title={video.title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/></div>}<a className="nc-pen-underline" href={video.url} target="_blank" rel="noreferrer">{video.title} · {video.provider} ↗</a><small>{video.note}</small><small className="nc-video-task">As you watch: listen for one new idea, then tell the Guide what you learned.</small></aside>}
    <details className="nc-sources nc-plus-cross"><summary>Sources and further reading</summary><p>{ageGuide?.src||lesson.src||"Learning library reference material."}</p></details>
  </article>;
}

export default function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const [authenticated,setAuthenticated]=useState(false);
  const [ageBand,setAgeBand]=useState<AgeBand|null>(()=>savedAge());
  const [page,setPage]=useState<Page>("home");
  const [selected,setSelected]=useState<Lesson|null>(null);
  const [search,setSearch]=useState("");
  const [subject,setSubject]=useState("All");
  const [completed,setCompleted]=useState<string[]>(()=>loadCompleted(savedAge()||"explorers"));
  const [savedLessons,setSavedLessons]=useState<string[]>(()=>loadSavedLessons());
  const [completedProjects,setCompletedProjects]=useState<string[]>(()=>loadCompletedProjects(savedAge()||"explorers"));
  const [progressByBand,setProgressByBand]=useState<Partial<Record<AgeBand,ParentProgressRecord>>>({});
  const [progressReady,setProgressReady]=useState(false);
  const [progressLoading,setProgressLoading]=useState(false);
  const [progressError,setProgressError]=useState("");
  const [accountOpen,setAccountOpen]=useState(false);
  const [navMinimized,setNavMinimized]=useState(false);
  const [navQuiet,setNavQuiet]=useState(false);
  const [appearanceOpen,setAppearanceOpen]=useState(false);
  const [theme,setTheme]=useState<"classic"|"meadow"|"lavender">("classic");
  const [fontScale,setFontScale]=useState<"compact"|"standard"|"large">("standard");
  const [fontStyle,setFontStyle]=useState<"rounded"|"editorial"|"system">("rounded");
  const [iconStyle,setIconStyle]=useState<"classic"|"soft"|"minimal">("classic");
  const [appearanceReady,setAppearanceReady]=useState(false);

  useEffect(()=>{
    try {
      const saved=JSON.parse(localStorage.getItem("ukaegbu-appearance")||"{}") as Record<string,string>;
      if(["classic","meadow","lavender"].includes(saved.theme||""))setTheme(saved.theme as "classic"|"meadow"|"lavender");
      if(["compact","standard","large"].includes(saved.fontScale||""))setFontScale(saved.fontScale as "compact"|"standard"|"large");
      if(["rounded","editorial","system"].includes(saved.fontStyle||""))setFontStyle(saved.fontStyle as "rounded"|"editorial"|"system");
      if(["classic","soft","minimal"].includes(saved.iconStyle||""))setIconStyle(saved.iconStyle as "classic"|"soft"|"minimal");
    } catch {}
    setAppearanceReady(true);
  },[]);
  useEffect(()=>{
    if(!appearanceReady)return;
    const root=document.documentElement;
    if(theme==="classic")root.removeAttribute("data-clubhouse-theme");else root.dataset.clubhouseTheme=theme;
    root.dataset.clubhouseFontScale=fontScale;
    root.dataset.clubhouseFontStyle=fontStyle;
    root.dataset.clubhouseIconStyle=iconStyle;
    try{localStorage.setItem("ukaegbu-appearance",JSON.stringify({theme,fontScale,fontStyle,iconStyle}));}catch{}
  },[appearanceReady,theme,fontScale,fontStyle,iconStyle]);

  useEffect(()=>{
    let idleTimer=0;
    const onScroll=()=>{setNavQuiet(false);window.clearTimeout(idleTimer);idleTimer=window.setTimeout(()=>setNavQuiet(true),1800);};
    window.addEventListener("scroll",onScroll,{passive:true});
    return()=>{window.clearTimeout(idleTimer);window.removeEventListener("scroll",onScroll);};
  },[]);

  useEffect(()=>{
    const root=document.documentElement;
    if(appearanceOpen)root.dataset.appearanceOpen="true";else root.removeAttribute("data-appearance-open");
    return()=>root.removeAttribute("data-appearance-open");
  },[appearanceOpen]);

  useEffect(()=>{
    const lenis = new Lenis({
      autoRaf: true,
      anchors: true,
      allowNestedScroll: false,
      lerp: 0.105,
      smoothWheel: true,
      syncTouch: false,
      respectReducedMotion: true,
      stopInertiaOnNavigate: true,
      prevent: (node) => node instanceof HTMLElement && Boolean(node.closest("[data-lenis-prevent]"))
    });
    const updateLivingScene = (event: { progress?: number; velocity?: number }) => {
      const root = document.documentElement;
      root.style.setProperty("--lh-scroll-progress", String(event.progress ?? 0));
      const velocity = Math.max(-1, Math.min(1, event.velocity ?? 0));
      root.style.setProperty("--lh-scroll-velocity", String(velocity));
      root.style.setProperty("--lh-scroll-stretch", (1 + Math.abs(velocity) * .12).toFixed(3));
      const hero = document.querySelector<HTMLElement>(".lh-home-hero");
      if (hero) {
        const rect = hero.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / (window.innerHeight + rect.height)));
        hero.style.setProperty("--lh-scene-progress", progress.toFixed(3));
        hero.style.setProperty("--lh-scene-shift", ((progress - .5) * -18).toFixed(2) + "px");
        hero.style.setProperty("--lh-scene-rotate", ((progress - .5) * 1.4).toFixed(2) + "deg");
      }
    };
    lenisRef.current = lenis;
    lenis.on("scroll", updateLivingScene);
    return () => { lenis.off("scroll", updateLivingScene); lenis.destroy(); lenisRef.current = null; };
  },[]);

  useEffect(()=>{
    const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer=window.matchMedia("(pointer: fine)").matches;
    const revealTargets=Array.from(document.querySelectorAll<HTMLElement>(".lh-home-hero,.lh-progress-strip,.lh-section-block,.lh-portal,.lh-age-card,.nc-auth-story-image,.nc-entry-orbit,.lh-page > *"));
    if(!reduceMotion && "IntersectionObserver" in window){
      const observer=new IntersectionObserver(entries=>{
        for(const entry of entries){
          if(entry.isIntersecting){entry.target.classList.add("lh-motion-visible");observer.unobserve(entry.target);}
        }
      },{threshold:0.12,rootMargin:"0px 0px -6% 0px"});
      // Never leave content hidden if a browser, full-page capture, or interrupted scroll
      // fails to deliver IntersectionObserver callbacks.
      const revealFallback=window.setTimeout(()=>{
        revealTargets.forEach(element=>element.classList.add("lh-motion-visible"));
        observer.disconnect();
      },1600);
      revealTargets.forEach((element,index)=>{
        if(element.getBoundingClientRect().top<window.innerHeight*.92){element.classList.add("lh-motion-visible");return;}
        element.classList.add("lh-motion-reveal");
        element.style.setProperty("--lh-reveal-order",String(Math.min(index,8)));
        observer.observe(element);
      });
      if(!finePointer){
        return ()=>{window.clearTimeout(revealFallback);observer.disconnect();};
      }
      const heroes=Array.from(document.querySelectorAll<HTMLElement>(".lh-home-hero"));
      const cleanups:(()=>void)[]=[];
      heroes.forEach(hero=>{
        let frame=0;
        const move=(event:PointerEvent)=>{
          cancelAnimationFrame(frame);
          frame=requestAnimationFrame(()=>{
            const rect=hero.getBoundingClientRect();
            const x=(event.clientX-rect.left)/Math.max(1,rect.width)-.5;
            const y=(event.clientY-rect.top)/Math.max(1,rect.height)-.5;
            hero.style.setProperty("--lh-pointer-x",(x*22).toFixed(2)+"px");
            hero.style.setProperty("--lh-pointer-y",(y*18).toFixed(2)+"px");
          });
        };
        const reset=()=>{cancelAnimationFrame(frame);hero.style.setProperty("--lh-pointer-x","0px");hero.style.setProperty("--lh-pointer-y","0px");};
        hero.addEventListener("pointermove",move,{passive:true});hero.addEventListener("pointerleave",reset,{passive:true});
        cleanups.push(()=>{cancelAnimationFrame(frame);hero.removeEventListener("pointermove",move);hero.removeEventListener("pointerleave",reset);});
      });
      return ()=>{window.clearTimeout(revealFallback);observer.disconnect();cleanups.forEach(cleanup=>cleanup());};
    }
    if(!reduceMotion && finePointer){
      const heroes=Array.from(document.querySelectorAll<HTMLElement>(".lh-home-hero"));
      const cleanups:(()=>void)[]=[];
      heroes.forEach(hero=>{
        const move=(event:PointerEvent)=>{const rect=hero.getBoundingClientRect();hero.style.setProperty("--lh-pointer-x",((((event.clientX-rect.left)/Math.max(1,rect.width)-.5)*22).toFixed(2))+"px");hero.style.setProperty("--lh-pointer-y",((((event.clientY-rect.top)/Math.max(1,rect.height)-.5)*18).toFixed(2))+"px");};
        const reset=()=>{hero.style.setProperty("--lh-pointer-x","0px");hero.style.setProperty("--lh-pointer-y","0px");};
        hero.addEventListener("pointermove",move,{passive:true});hero.addEventListener("pointerleave",reset,{passive:true});cleanups.push(()=>{hero.removeEventListener("pointermove",move);hero.removeEventListener("pointerleave",reset);});
      });
      return ()=>cleanups.forEach(cleanup=>cleanup());
    }
  },[ageBand,page,selected]);

  // On touch screens the same scene responds to a short, non-blocking finger drag.
  useEffect(()=>{
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.matchMedia("(pointer: fine)").matches)return;
    const hero=document.querySelector<HTMLElement>(".lh-home-hero");
    if(!hero)return;
    let active=false;
    let frame=0;
    const move=(event:PointerEvent)=>{
      if(!active || event.pointerType!=="touch")return;
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        const rect=hero.getBoundingClientRect();
        const x=(event.clientX-rect.left)/Math.max(1,rect.width)-.5;
        const y=(event.clientY-rect.top)/Math.max(1,rect.height)-.5;
        hero.style.setProperty("--lh-pointer-x",(x*18).toFixed(2)+"px");
        hero.style.setProperty("--lh-pointer-y",(y*14).toFixed(2)+"px");
      });
    };
    const down=(event:PointerEvent)=>{if(event.pointerType==="touch"){active=true;move(event)}};
    const up=()=>{active=false;cancelAnimationFrame(frame);hero.style.setProperty("--lh-pointer-x","0px");hero.style.setProperty("--lh-pointer-y","0px")};
    hero.addEventListener("pointerdown",down,{passive:true});
    hero.addEventListener("pointermove",move,{passive:true});
    hero.addEventListener("pointerup",up,{passive:true});
    hero.addEventListener("pointercancel",up,{passive:true});
    return ()=>{cancelAnimationFrame(frame);hero.removeEventListener("pointerdown",down);hero.removeEventListener("pointermove",move);hero.removeEventListener("pointerup",up);hero.removeEventListener("pointercancel",up)};
  },[ageBand,page,selected]);

  // Event delegation keeps movement-responsive surfaces working after filters and game menus re-render.
  useEffect(()=>{
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.matchMedia("(hover: hover) and (pointer: fine)").matches)return;
    const root=document.querySelector<HTMLElement>(".lh-app-shell")||document.body;
    const selector=".lh-lesson-card,.nc-phase-three-card,.lh-age-card,.world-card";
    let activeCard:HTMLElement|null=null;
    let frame=0;
    const reset=(card:HTMLElement)=>{
      card.style.setProperty("--surface-tilt-x","0deg");
      card.style.setProperty("--surface-tilt-y","0deg");
      card.style.setProperty("--surface-x","50%");
      card.style.setProperty("--surface-y","50%");
    };
    const move=(event:PointerEvent)=>{
      const target=event.target instanceof HTMLElement?event.target:null;
      const card=target?.closest<HTMLElement>(selector)||null;
      if(activeCard&&activeCard!==card)reset(activeCard);
      activeCard=card;
      if(!card)return;
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        const rect=card.getBoundingClientRect();
        const x=Math.max(0,Math.min(1,(event.clientX-rect.left)/Math.max(1,rect.width)));
        const y=Math.max(0,Math.min(1,(event.clientY-rect.top)/Math.max(1,rect.height)));
        card.style.setProperty("--surface-tilt-x",((.5-y)*4.2).toFixed(2)+"deg");
        card.style.setProperty("--surface-tilt-y",((x-.5)*5.2).toFixed(2)+"deg");
        card.style.setProperty("--surface-x",(x*100).toFixed(1)+"%");
        card.style.setProperty("--surface-y",(y*100).toFixed(1)+"%");
      });
    };
    const leave=(event:PointerEvent)=>{
      if(!activeCard)return;
      const next=event.relatedTarget;
      if(next instanceof Node&&activeCard.contains(next))return;
      cancelAnimationFrame(frame);
      reset(activeCard);
      activeCard=null;
    };
    root.addEventListener("pointermove",move,{passive:true});
    root.addEventListener("pointerout",leave,{passive:true});
    return()=>{
      cancelAnimationFrame(frame);
      root.removeEventListener("pointermove",move);
      root.removeEventListener("pointerout",leave);
      if(activeCard)reset(activeCard);
    };
  },[ageBand,page,selected,search,subject]);

  useEffect(()=>{
    if(!authenticated)return;
    let active=true;
    setProgressLoading(true);
    fetch("/api/progress",{credentials:"same-origin",cache:"no-store",headers:{Accept:"application/json"},signal:AbortSignal.timeout(12000)})
      .then(async response=>{
        const data=await response.json().catch(()=>({}));
        if(!response.ok)throw new Error(data.error||"Parent progress could not be loaded.");
        const rows=Array.isArray(data.progress)?data.progress as ParentProgressRecord[]:[];
        const remoteMap:Partial<Record<AgeBand,ParentProgressRecord>>={};
        for(const row of rows)if(row.ageBand==="explorers"||row.ageBand==="innovators")remoteMap[row.ageBand]=row;
        if(!active)return;
        const mergedMap:Partial<Record<AgeBand,ParentProgressRecord>>={};
        const backfills:Promise<void>[]=[];
        const localSaved=loadSavedLessons();
        for(const band of ["explorers","innovators"] as const){
          const remote=remoteMap[band];
          const mergedCompleted=mergeIds(loadCompleted(band),remote?.completedLessons||[]);
          const mergedSaved=mergeIds(localSaved,remote?.savedLessons||[]);
          const mergedProjects=mergeIds(loadCompletedProjects(band),remote?.completedProjects||[]);
          mergedMap[band]={ageBand:band,completedLessons:mergedCompleted,savedLessons:mergedSaved,completedProjects:mergedProjects,updatedAt:remote?.updatedAt||0};
          try{
            localStorage.setItem("ukaegbu-completed-"+band,JSON.stringify(mergedCompleted));
            localStorage.setItem("ukaegbu-saved-lessons",JSON.stringify(mergedSaved));
            localStorage.setItem("ukaegbu-phase-three-pathways-"+band,JSON.stringify(mergedProjects));
          }catch{}
          if(!remote&&(mergedCompleted.length||mergedSaved.length||mergedProjects.length)){
            backfills.push(fetch("/api/progress",{method:"PUT",credentials:"same-origin",cache:"no-store",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({ageBand:band,completedLessons:mergedCompleted,savedLessons:mergedSaved,completedProjects:mergedProjects}),signal:AbortSignal.timeout(12000)}).then(async saved=>{
              const result=await saved.json().catch(()=>({}));
              if(!saved.ok)throw new Error(result.error||"A previous learning record could not be migrated.");
              if(result.progress)mergedMap[band]=result.progress as ParentProgressRecord;
            }));
          }
        }
        const band=savedAge()||"explorers";
        setCompleted(mergedMap[band]?.completedLessons||[]);
        setSavedLessons(mergedMap[band]?.savedLessons||[]);
        setCompletedProjects(mergedMap[band]?.completedProjects||[]);
        setProgressByBand(mergedMap);
        const migrationResults=await Promise.allSettled(backfills);
        if(migrationResults.some(result=>result.status==="rejected"))setProgressError("Some earlier device progress could not be synced. You can retry from the Parent overview.");
        else setProgressError("");
      })
      .catch(error=>{if(active)setProgressError(error instanceof Error?error.message:"Parent progress is unavailable. Device progress is still kept.");})
      .finally(()=>{if(active){setProgressReady(true);setProgressLoading(false);}});
    return()=>{active=false;};
  },[authenticated]);

  useEffect(()=>{
    if(!authenticated||!progressReady||!ageBand)return;
    const timer=window.setTimeout(async()=>{
      try{
        const response=await fetch("/api/progress",{
          method:"PUT",credentials:"same-origin",cache:"no-store",
          headers:{"Content-Type":"application/json",Accept:"application/json"},
          body:JSON.stringify({ageBand,completedLessons:completed,savedLessons,completedProjects}),
          signal:AbortSignal.timeout(12000)
        });
        const data=await response.json().catch(()=>({}));
        if(!response.ok)throw new Error(data.error||"Progress could not be synced.");
        if(data.progress)setProgressByBand(previous=>({...previous,[ageBand]:data.progress as ParentProgressRecord}));
        setProgressError("");
      }catch(error){setProgressError(error instanceof Error?error.message:"Progress sync is temporarily unavailable.");}
    },650);
    return()=>window.clearTimeout(timer);
  },[authenticated,progressReady,ageBand,completed,savedLessons,completedProjects]);

  const subjects=useMemo(()=>["All",...librarySubjects],[]);
  const normalizedSearch=search.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9\s-]/g," ").replace(/\s+/g," ").trim();
  const savedLibraryLessons=useMemo(()=>libraryLessons.filter(item=>savedLessons.includes(item.id)),[savedLessons]);
  const visible=useMemo(()=>libraryLessons.filter(l=>{
    if(subject!=="All"&&subjectFor(l.tag)!==subject)return false;
    if(!normalizedSearch)return true;
    const haystack=(l.title+" "+l.intro+" "+l.tag+" "+l.id).normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/-/g," ");
    return normalizedSearch.split(" ").every(term=>haystack.includes(term));
  }),[subject,normalizedSearch]) as unknown as TopicCardLesson[];

  function chooseAge(v:AgeBand){
    const remote=progressByBand[v];
    const nextCompleted=mergeIds(loadCompleted(v),remote?.completedLessons||[]);
    const nextSaved=mergeIds(loadSavedLessons(),remote?.savedLessons||[]);
    const nextProjects=mergeIds(loadCompletedProjects(v),remote?.completedProjects||[]);
    setAgeBand(v);setPage("home");setSelected(null);setCompleted(nextCompleted);setSavedLessons(nextSaved);setCompletedProjects(nextProjects);
    try{localStorage.setItem("ukaegbu-age-band",v);localStorage.setItem("ukaegbu-completed-"+v,JSON.stringify(nextCompleted));localStorage.setItem("ukaegbu-saved-lessons",JSON.stringify(nextSaved));localStorage.setItem("ukaegbu-phase-three-pathways-"+v,JSON.stringify(nextProjects));}catch{}
  }
  function completeLesson(id:string){
    const next=mergeIds(completed,[id]);setCompleted(next);
    try{localStorage.setItem("ukaegbu-completed-"+(ageBand||"explorers"),JSON.stringify(next));}catch{}
  }
  function toggleSavedLesson(id:string){
    const next=savedLessons.includes(id)?savedLessons.filter(item=>item!==id):[...savedLessons,id];
    setSavedLessons(next);try{localStorage.setItem("ukaegbu-saved-lessons",JSON.stringify(next));}catch{}
  }
  function toggleProject(id:string){
    const next=completedProjects.includes(id)?completedProjects.filter(item=>item!==id):[...completedProjects,id];
    setCompletedProjects(next);try{localStorage.setItem("ukaegbu-phase-three-pathways-"+(ageBand||"explorers"),JSON.stringify(next));}catch{}
  }
  function navigate(p:Page){
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const applyRoute = () => {
      setSelected(null);
      setPage(p);
      if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: reduced, duration: reduced ? 0 : .72, easing: value => 1 - Math.pow(1 - value, 3), force: true });
      else window.scrollTo({top:0,behavior:reduced?"auto":"smooth"});
    };
    // Native View Transitions provide a composed route handoff where supported.
    // Lenis remains responsible for the eased scroll reset; unsupported browsers
    // retain the same route behaviour without a blocking polyfill.
    const transitionDocument = document as Document & {
      startViewTransition?: (callback: () => void) => { finished: Promise<void> };
    };
    if (!reduced && typeof transitionDocument.startViewTransition === "function") {
      transitionDocument.startViewTransition(applyRoute);
    } else {
      applyRoute();
    }
  }
  async function refreshProgress(){
    setProgressLoading(true);setProgressError("");
    try{
      const response=await fetch("/api/progress",{credentials:"same-origin",cache:"no-store",headers:{Accept:"application/json"},signal:AbortSignal.timeout(12000)});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data.error||"Parent progress could not be refreshed.");
      const map:Partial<Record<AgeBand,ParentProgressRecord>>={};
      for(const row of (Array.isArray(data.progress)?data.progress:[]) as ParentProgressRecord[])if(row.ageBand==="explorers"||row.ageBand==="innovators")map[row.ageBand]=row;
      setProgressByBand(map);
    }catch(error){setProgressError(error instanceof Error?error.message:"Parent progress could not be refreshed.");}
    finally{setProgressLoading(false);}
  }
  function signOut(){
    setAccountOpen(false);setAuthenticated(false);setAgeBand(null);setSelected(null);setPage("home");setProgressReady(false);setProgressByBand({});
  }
  const progressRecords=progressByBand;
  if(!authenticated)return <Suspense fallback={<Loading/>}><AuthPanel fullPage onAuthenticated={()=>setAuthenticated(true)}/></Suspense>;

  if(!ageBand&&page==="parent")return <main className="lh-onboarding">
    <header className="lh-onboarding-brand"><span className="lh-brand-symbol">U.</span><span><b>THE UKAEGBU’S</b><small>CLUB HOUSE</small></span><FeedbackControls/><button type="button" onClick={()=>setAccountOpen(true)}>Account settings ↗</button></header>
    <div className="lh-main"><Suspense fallback={<Loading/>}><ParentDashboard records={progressRecords} loading={progressLoading} error={progressError} lessonCount={libraryLessons.length} onRefresh={()=>void refreshProgress()} onChooseAge={chooseAge} onAccount={()=>setAccountOpen(true)}/></Suspense></div>
    <footer className="lh-onboarding-footer"><button type="button" onClick={()=>setPage("home")}>Back to learning group selection</button><span>FAMILY SPACE</span></footer>
    {accountOpen&&<Suspense fallback={<Loading/>}><AuthPanel onClose={()=>setAccountOpen(false)} onSignedOut={signOut}/></Suspense>}
  </main>;
  if(!ageBand)return <main className="lh-onboarding">
    <header className="lh-onboarding-brand"><span className="lh-brand-symbol">U.</span><span><b>THE UKAEGBU’S</b><small>CLUB HOUSE</small></span><FeedbackControls/><button type="button" onClick={()=>setPage("parent")}>Parent progress ↗</button></header>
    <section className="lh-onboarding-intro"><div className="lh-kicker"><span>THE LEARNING WORLD</span><i/> TWO DISTINCT PATHS</div><h1>Every curious mind<br/><em>starts somewhere.</em></h1><p>Choose a learning space. Each one has its own pace, language and level of challenge.</p></section>
    <div className="lh-age-grid">
      <button data-feedback="success" type="button" className="lh-age-card is-explorer" onClick={()=>chooseAge("explorers")}><span className="lh-age-number">01 / 05—07</span><div className="lh-age-art lh-age-art-explorer"><img src="https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=1200&q=85&auto=format&fit=crop" alt="" loading="eager" decoding="async"/><span className="lh-age-art-label">WONDER STARTS HERE</span><span className="lh-age-art-orbit" aria-hidden="true"/></div><div className="lh-age-card-copy"><h2>Little Explorer</h2><p>Stories, first principles, playful science and small discoveries that build confidence.</p><b>Enter learning space <span>↗</span></b></div></button>
      <button data-feedback="success" type="button" className="lh-age-card is-innovator" onClick={()=>chooseAge("innovators")}><span className="lh-age-number">02 / 09—12</span><div className="lh-age-art lh-age-art-innovator"><img src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&q=85&auto=format&fit=crop" alt="" loading="eager" decoding="async"/><span className="lh-age-art-label">IDEAS GO FURTHER</span><span className="lh-age-art-orbit" aria-hidden="true"/></div><div className="lh-age-card-copy"><h2>Young Innovator</h2><p>Deeper explanations, coding, data, design challenges and independent projects.</p><b>Enter learning space <span>↗</span></b></div></button>
    </div>
    <footer className="lh-onboarding-footer"><span>THE UKAEGBU’S CLUB HOUSE</span><span>LEARN / MAKE / DISCOVER</span></footer>
    {accountOpen&&<Suspense fallback={<Loading/>}><AuthPanel onClose={()=>setAccountOpen(false)} onSignedOut={signOut}/></Suspense>}
  </main>;

  const currentLabel=ageBand==="explorers"?"LITTLE EXPLORER / 05—07":"YOUNG INNOVATOR / 09—12";
  const navIndex=selected?1:page==="home"?0:page==="learn"?1:page==="play"?2:page==="ask"?3:4;
  return <div className="lh-app-shell" data-age-band={ageBand} data-page={selected?"lesson":page}>
    <a className="lh-skip" href="#lh-main">Skip to content</a>
    <header className="lh-topbar">
      <button data-feedback="tap" type="button" className="lh-brand" onClick={()=>navigate("home")} aria-label="The Ukaegbu's Club House home"><span className="lh-brand-symbol">U.</span><span className="lh-brand-type"><b>THE UKAEGBU’S</b><small>CLUB HOUSE</small></span></button>
      <div className="lh-topbar-center"><span className="lh-status-dot"/><span>AN OPEN WORLD OF LEARNING</span></div>
      <div className="lh-topbar-actions"><FeedbackControls/><div className="lh-appearance-control"><button type="button" className="lh-appearance-trigger" aria-label="Appearance and text settings" aria-expanded={appearanceOpen} aria-controls="lh-appearance-popover" onClick={()=>setAppearanceOpen(value=>!value)}>Aa</button>{appearanceOpen&&<section className="lh-appearance-popover" id="lh-appearance-popover" aria-label="Appearance settings"><strong>Display settings</strong><label>Colour theme<select value={theme} onChange={event=>setTheme(event.target.value as typeof theme)}><option value="classic">Classic</option><option value="meadow">Meadow</option><option value="lavender">Lavender</option></select></label><label>Text size<select value={fontScale} onChange={event=>setFontScale(event.target.value as typeof fontScale)}><option value="compact">Compact</option><option value="standard">Standard</option><option value="large">Large</option></select></label><label>Font style<select value={fontStyle} onChange={event=>setFontStyle(event.target.value as typeof fontStyle)}><option value="rounded">Rounded</option><option value="editorial">Editorial</option><option value="system">System</option></select></label><label>Icon style<select value={iconStyle} onChange={event=>setIconStyle(event.target.value as typeof iconStyle)}><option value="classic">Classic</option><option value="soft">Soft</option><option value="minimal">Minimal</option></select></label><button className="lh-appearance-close" type="button" onClick={()=>setAppearanceOpen(false)}>Close settings</button></section>}</div><button data-feedback="tap" type="button" className="lh-age-pill" aria-label={`Switch learning group. Current group: ${currentLabel}`} onClick={()=>{setAgeBand(null);setSelected(null);setPage("home");}}>{ageBand==="explorers"?"Explorer":"Innovator"}<span>⌄</span></button><button data-feedback="tap" type="button" className={"lh-account-button"+(authenticated?" is-authenticated":"")} onClick={()=>setAccountOpen(true)} aria-label={authenticated?"Open parent account":"Sign in to parent account"} aria-haspopup="dialog" aria-expanded={accountOpen}><span className="lh-account-avatar" aria-hidden="true">P</span><span className="lh-account-label">Account</span><span className="lh-account-arrow" aria-hidden="true">↗</span></button></div>
    </header>
    <main className="lh-main" id="lh-main" key={selected?.id || page}>
      {selected?<LessonView lesson={selected} ageBand={ageBand} completed={completed.includes(selected.id)} onComplete={()=>completeLesson(selected.id)} onBack={()=>setSelected(null)}/>:page==="parent"?
        <Suspense fallback={<Loading/>}><ParentDashboard records={progressRecords} loading={progressLoading} error={progressError} lessonCount={libraryLessons.length} onRefresh={()=>void refreshProgress()} onChooseAge={chooseAge} onAccount={()=>setAccountOpen(true)}/></Suspense>
      :page==="home"?<section className="lh-home">
        <div className="lh-kicker"><span>THE LEARNING WORLD</span><i/> {currentLabel}</div>
        <div className="lh-home-hero">
          <div className="lh-home-copy"><span className="lh-index">01 — A WORLD OF POSSIBILITY</span><h1>Curiosity has<br/><em>no edges.</em></h1><p>{ageBand==="explorers"?"Follow the questions that make you wonder. Explore clear explanations, stories, nature and playful experiments at your own pace.":"Follow a question further. Connect science, mathematics, technology and enterprise through deeper explanations and practical challenges."}</p><div className="lh-hero-actions"><button data-feedback="tap" type="button" className="lh-primary-action" onClick={()=>navigate("learn")}>Explore the library <span>↗</span></button><button data-feedback="tap" type="button" className="lh-text-action" onClick={()=>navigate("play")}>Enter the play room <span>→</span></button></div><div className="lh-hero-footnote"><span>01 / 04</span><span>READ · QUESTION · CREATE</span></div></div>
          <div className="lh-home-art"><div className="lh-art-caption"><span>YOUR WORLD</span><span>EST. CURIOSITY</span></div><Suspense fallback={<div className="nc-loading" role="status">Preparing your learning world…</div>}><LearningUniverse ageBand={ageBand}/></Suspense><div className="lh-art-side-note">THE MORE YOU EXPLORE,<br/>THE MORE YOU NOTICE.</div></div>
        </div>
        <div className="lh-progress-strip"><div><span>YOUR DISCOVERIES</span><b>{completed.length.toString().padStart(2,"0")} <small>/ {libraryLessons.length.toString().padStart(2,"0")}</small></b></div><div className="lh-progress-line"><span style={{width:Math.min(100,completed.length/libraryLessons.length*100)+"%"}}/></div><span>{Math.round(completed.length/Math.max(1,libraryLessons.length)*100)}% COMPLETE</span></div>
        <section className="lh-featured-topics" aria-labelledby="lh-featured-title"><div className="lh-section-heading"><div><span>03 — A WORLD OF DISCOVERY</span><h2 id="lh-featured-title">Take a closer look.</h2><p>Real subjects. Rich visuals. One tap opens the full exploration.</p></div><span className="lh-section-index">05</span></div><SmooothyTrack label="Featured discoveries. Drag, swipe or use the arrow keys to explore the topic cards.">{featuredTopics.map((topic,index)=><button className="lh-topic-preview-card" type="button" key={topic.id} aria-label={"Explore "+topic.title+" in "+subjectFor(topic.tag)} onPointerMove={moveTopicCard} onPointerLeave={resetTopicCard} onClick={()=>{playLessonFeedback("tap");setSelected(topic as Lesson);setPage("learn");}}><img src={optimiseCardImage(topic.img || topicFallbackImage(topic.tag), 760)} alt="" loading="lazy" decoding="async" onError={event=>{const image=event.currentTarget;const fallback=topicFallbackImage(topic.tag);if(image.dataset.fallback!=="true"){image.dataset.fallback="true";image.src=fallback;}else{image.classList.add("is-unavailable");}}}/><span>{String(index+1).padStart(2,"0")} / {subjectFor(topic.tag)}</span><strong>{topic.title}</strong><i aria-hidden="true">↗</i></button>)}</SmooothyTrack></section>
        <section className="lh-section-block" aria-label="Guided learning projects"><Suspense fallback={<Loading/>}><PhaseThreePathways ageBand={ageBand} completedProjects={completedProjects} onToggleProject={toggleProject}/></Suspense></section>
      </section>:page==="learn"?<section className="lh-page lh-discover"><div className="lh-kicker"><span>THE LIBRARY</span><i/> {currentLabel}</div><h1>{ageBand==="explorers"?"What shall we explore?":"Choose a question worth investigating."}</h1><p className="lh-page-intro">{ageBand==="explorers"?"Pick a topic, discover something surprising and practise explaining it in your own words.":"Move beyond the first explanation: compare evidence, connect subjects and test your understanding with practical challenges."}</p>{savedLibraryLessons.length>0&&<section className="lh-saved-shelf lh-library-saved"><div className="lh-section-heading"><div><span>YOUR SHORTLIST · {savedLibraryLessons.length.toString().padStart(2,"0")}</span><h2>Saved for another day.</h2></div><span className="lh-section-index">↗</span></div><SmooothyTrack label="Your saved lessons. Drag, swipe or use the arrow keys to move between saved discoveries.">{savedLibraryLessons.map(item=><button data-feedback="tap" className="lh-saved-card" type="button" key={item.id} onClick={()=>setSelected(item)}><span>{subjectFor(item.tag)}</span><b>{item.title}</b><small>Open saved discovery ↗</small></button>)}</SmooothyTrack></section>}<div className="nc-filters"><label className="nc-sr" htmlFor="nc-search">Search lessons by topic, subject or keyword</label><input id="nc-search" type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search topics, ideas or keywords…" autoComplete="off"/><label className="nc-sr" htmlFor="nc-subject">Filter by subject</label><select id="nc-subject" value={subject} onChange={e=>setSubject(e.target.value)}>{subjects.map(s=><option key={s}>{s}</option>)}</select></div><p className="lh-result-count" aria-live="polite">{visible.length} {visible.length===1?"discovery":"discoveries"} available</p><div className="lh-lesson-grid">{visible.map((lesson,index)=><article className="nc-card lh-lesson-card" key={lesson.id} data-subject={subjectFor(lesson.tag).toLowerCase().replaceAll(" ","-")}><button type="button" className="nc-card-open" onClick={()=>setSelected(lesson as Lesson)}><img src={lesson.img || topicFallbackImage(lesson.tag)} alt="" loading="lazy" decoding="async" onError={event=>{const image=event.currentTarget;const fallback=topicFallbackImage(lesson.tag);if(image.dataset.fallback!=="true"){image.dataset.fallback="true";image.src=fallback;}else{image.classList.add("is-unavailable");}}}/><span>{String(index+1).padStart(2,"0")} / {subjectFor(lesson.tag)}</span><strong>{lesson.title}</strong><small>{lesson.intro}</small><b>{completed.includes(lesson.id)?"Completed":"Open discovery ↗"}</b></button><button type="button" className={"nc-save-button "+(savedLessons.includes(lesson.id)?"is-saved":"")} aria-label={savedLessons.includes(lesson.id)?"Remove saved lesson":"Save lesson"} aria-pressed={savedLessons.includes(lesson.id)} onClick={()=>toggleSavedLesson(lesson.id)}>{savedLessons.includes(lesson.id)?"Saved":"Save"}</button></article>)}</div>{visible.length===0&&<section className="lh-empty-state"><h2>No matches this time.</h2><p>Try another subject or a shorter search.</p><button type="button" onClick={()=>{setSearch("");setSubject("All")}}>Reset the library ↗</button></section>}</section>
      :page==="play"?<section className="lh-page lh-games"><div className="lh-kicker"><span>THE PLAY ROOM</span><i/> {currentLabel}</div><h1>{ageBand==="explorers"?"Play, notice and learn.":"Think ahead. Make a move. Learn from it."}</h1><p className="lh-page-intro">{ageBand==="explorers"?"Try a friendly challenge, practise taking turns and spot patterns as you play.":"Build strategic thinking through chess, word construction and a city-building money challenge. Every move is a chance to explain your reasoning."}</p><Suspense fallback={<GameLoading/>}><GameWorlds ageBand={ageBand==="explorers"?"5–7":"9–12"} onGuide={question=>window.dispatchEvent(new CustomEvent("clubhouse-prefill-question",{detail:question}))}/></Suspense></section>
      :<section className="lh-page lh-ask"><div className="lh-kicker"><span>THE LEARNING COMPANION</span><i/> {currentLabel}</div><h1>{ageBand==="explorers"?"What would you like to find out?":"What are you curious enough to investigate?"}</h1><p className="lh-page-intro">{ageBand==="explorers"?"Ask the Guide to explain a new word, tell you why something happens or help you understand a lesson step by step.":"Ask for a deeper explanation, a worked example, a counter-argument or a project idea."}</p><button type="button" className="lh-primary-action" onClick={()=>window.dispatchEvent(new Event("clubhouse-open-guide"))}>Start a conversation ↗</button></section>}
    </main>
    <footer className="lh-footer"><span>THE UKAEGBU’S CLUB HOUSE</span><span>BUILT FOR CURIOUS MINDS</span><button type="button" onClick={()=>{try{localStorage.removeItem("ukaegbu-age-band")}catch{}setAgeBand(null);setPage("home")}}>Change learning group</button></footer>
    <nav data-feedback="tap" className={"lh-bottom-nav"+(page==="parent"?" is-parent-page":"")+(navMinimized?" is-minimized":"")+(navQuiet?" is-quiet":"")} aria-label="Primary navigation" data-active-index={navIndex}><button type="button" className={page==="home"&&!selected?"active":""} aria-current={page==="home"&&!selected?"page":undefined} onClick={()=>navigate("home")}><span>01</span>Home</button><button type="button" className={page==="learn"||!!selected?"active":""} aria-current={page==="learn"||!!selected?"page":undefined} onClick={()=>navigate("learn")}><span>02</span>Library</button><button type="button" className={page==="play"?"active":""} aria-current={page==="play"?"page":undefined} onClick={()=>navigate("play")}><span>03</span>Play</button><button type="button" className={page==="ask"?"active":""} aria-current={page==="ask"?"page":undefined} onClick={()=>navigate("ask")}><span>04</span>Ask</button><button type="button" className={page==="parent"?"active":""} aria-current={page==="parent"?"page":undefined} onClick={()=>navigate("parent")}><span>05</span>Parent</button><button type="button" className="lh-nav-minimize" onClick={()=>setNavMinimized(value=>!value)} aria-expanded={!navMinimized} aria-label={navMinimized?"Expand navigation":"Minimize navigation"}>{navMinimized?"Open menu":"−"}</button></nav>
    {page!=="parent"&&<Suspense fallback={null}><ChatDock ageBand={ageBand} context={{pageLabel:selected?"Lesson: "+selected.title:page==="learn"?"Library lessons":page==="play"?"Game room":page==="ask"?"Ask the Guide":"Home",lessonTitle:selected?.title||"",lessonIntro:selected?.intro||"",ageBand:ageBand==="explorers"?"5–7":"9–12"}}/></Suspense>}
    {accountOpen&&<Suspense fallback={<Loading/>}><AuthPanel onClose={()=>setAccountOpen(false)} onSignedOut={signOut}/></Suspense>}
    <CursorRing/>
  </div>;
}
