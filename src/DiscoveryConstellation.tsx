import "./discovery-constellation.css";

type AgeBand = "explorers" | "innovators";

function Glyph({ kind }: { kind: "science" | "words" | "numbers" | "making" }) {
  if (kind === "science") return <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M18 6h12M21 6v13L11 37a4 4 0 0 0 3.5 6h19a4 4 0 0 0 3.5-6L27 19V6" /><path d="M16 32h16M20 27h8" /><circle cx="21" cy="36" r="1.5" /><circle cx="29" cy="34" r="1.5" /></svg>;
  if (kind === "words") return <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 10h32v23H22l-9 7v-7H8z" /><path d="M15 18h18M15 24h13" /></svg>;
  if (kind === "numbers") return <svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="8" width="32" height="32" rx="8" /><path d="M17 18h5v13M27 18c1-2 8-2 8 2 0 3-8 6-8 11h9" /></svg>;
  return <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 7v13m0 8v13M7 24h13m8 0h13" /><path d="M24 7 19 12m5-5 5 5M41 24l-5-5m5 5-5 5M24 41l-5-5m5 5 5-5M7 24l5-5m-5 5 5 5" /><circle cx="24" cy="24" r="7" /></svg>;
}

export default function DiscoveryConstellation({ ageBand }: { ageBand: AgeBand }) {
  const subtitle = ageBand === "explorers" ? "Little discoveries. Big beginnings." : "Big questions. Brilliant ideas.";
  return <div className="nc-constellation" role="img" aria-label={`An animated discovery constellation for ${ageBand === "explorers" ? "Little Explorers" : "Young Innovators"}, connecting science, words, numbers and making.`}>
    <div className="nc-constellation-topline"><span>THE DISCOVERY UNIVERSE</span><i /></div>
    <div className="nc-constellation-stage">
      <svg className="nc-constellation-links" viewBox="0 0 520 440" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id="constellation-line" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#86a98b" stopOpacity=".12"/><stop offset=".5" stopColor="#6e9977" stopOpacity=".72"/><stop offset="1" stopColor="#d9ad70" stopOpacity=".18"/></linearGradient></defs>
        <path d="M95 95 260 220 425 95M95 345 260 220 425 345M95 95 95 345M425 95 425 345" fill="none" stroke="url(#constellation-line)" strokeWidth="1.5" strokeDasharray="4 7"/>
        <circle cx="260" cy="220" r="152" fill="none" stroke="#86a98b" strokeOpacity=".25" strokeDasharray="2 9"/>
      </svg>
      <div className="nc-constellation-node node-science"><span className="node-icon"><Glyph kind="science"/></span><b>SCIENCE</b><small>Ask why</small></div>
      <div className="nc-constellation-node node-words"><span className="node-icon"><Glyph kind="words"/></span><b>WORDS</b><small>Find meaning</small></div>
      <div className="nc-constellation-node node-numbers"><span className="node-icon"><Glyph kind="numbers"/></span><b>NUMBERS</b><small>Spot patterns</small></div>
      <div className="nc-constellation-node node-making"><span className="node-icon"><Glyph kind="making"/></span><b>MAKING</b><small>Build ideas</small></div>
      <div className="nc-constellation-core">
        <div className="nc-core-orbit orbit-one"/><div className="nc-core-orbit orbit-two"/>
        <div className="nc-core-globe">
          <div className="nc-core-shine"/>
          <div className="nc-core-book"><span/><span/><i/></div>
          <div className="nc-core-star star-one"/><div className="nc-core-star star-two"/>
        </div>
        <span className="nc-core-caption">CURIOSITY</span>
      </div>
      <span className="nc-constellation-spark spark-a"/><span className="nc-constellation-spark spark-b"/><span className="nc-constellation-spark spark-c"/>
    </div>
    <div className="nc-constellation-footer"><span>{subtitle}</span><span className="nc-constellation-index">01 <i/> 04</span></div>
  </div>;
}
