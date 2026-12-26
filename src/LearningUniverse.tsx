type AgeBand = "explorers" | "innovators";

function Icon({ kind }: { kind: "science" | "words" | "numbers" | "making" }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (kind === "science") return <svg viewBox="0 0 48 48" aria-hidden="true"><path {...common} d="M18 6h12M21 6v13L11 37a4 4 0 0 0 3.5 6h19a4 4 0 0 0 3.5-6L27 19V6M15 32h18"/><circle {...common} cx="21" cy="36" r="1.5"/><circle {...common} cx="29" cy="35" r="1.5"/></svg>;
  if (kind === "words") return <svg viewBox="0 0 48 48" aria-hidden="true"><path {...common} d="M8 10h32v23H22l-9 7v-7H8zM15 18h18M15 24h13"/></svg>;
  if (kind === "numbers") return <svg viewBox="0 0 48 48" aria-hidden="true"><rect {...common} x="8" y="8" width="32" height="32" rx="8"/><path {...common} d="M17 18h5v13M27 18c1-2 8-2 8 2 0 3-8 6-8 11h9"/></svg>;
  return <svg viewBox="0 0 48 48" aria-hidden="true"><path {...common} d="M24 7v13m0 8v13M7 24h13m8 0h13"/><circle {...common} cx="24" cy="24" r="7"/></svg>;
}

export default function LearningUniverse({ ageBand }: { ageBand: AgeBand }) {
  const young = ageBand === "explorers";
  return (
    <div className="nc-learning-universe" role="img" aria-label={`An animated learning universe connecting science, words, numbers and creative making for ${young ? "Little Explorers" : "Young Innovators"}.`}>
      <div className="nc-universe-topline"><span>THE DISCOVERY UNIVERSE</span><i /></div>
      <div className="nc-universe-stage">
        <div className="nc-universe-halo" />
        <div className="nc-universe-orbit nc-universe-orbit-one" />
        <div className="nc-universe-orbit nc-universe-orbit-two" />
        <div className="nc-universe-orbit nc-universe-orbit-three" />
        <div className="nc-universe-node nc-universe-science"><span><Icon kind="science"/></span><b>SCIENCE</b><small>Ask why</small></div>
        <div className="nc-universe-node nc-universe-words"><span><Icon kind="words"/></span><b>WORDS</b><small>Find meaning</small></div>
        <div className="nc-universe-node nc-universe-numbers"><span><Icon kind="numbers"/></span><b>NUMBERS</b><small>Spot patterns</small></div>
        <div className="nc-universe-node nc-universe-making"><span><Icon kind="making"/></span><b>MAKING</b><small>Build ideas</small></div>
        <div className="nc-universe-core">
          <div className="nc-universe-core-shine" />
          <svg viewBox="0 0 120 90" aria-hidden="true"><path d="M8 20c17-7 33-4 52 8v48C41 64 25 62 8 69z" fill="#fffdf5" stroke="#759579" strokeWidth="2"/><path d="M112 20c-17-7-33-4-52 8v48c19-12 35-14 52-7z" fill="#f5eddb" stroke="#759579" strokeWidth="2"/><path d="M60 28v48" stroke="#9aab8d" strokeWidth="2"/><path d="M17 34c10-3 20-1 31 4M17 44c10-3 20-1 31 4M103 34c-10-3-20-1-31 4M103 44c-10-3-20-1-31 4" fill="none" stroke="#c0cdb7" strokeWidth="2" strokeLinecap="round"/></svg>
          <span className="nc-universe-core-label">CURIOSITY</span>
        </div>
        <span className="nc-universe-star star-one" /><span className="nc-universe-star star-two" /><span className="nc-universe-star star-three" />
      </div>
      <div className="nc-universe-footer"><span>{young ? "Little discoveries. Big beginnings." : "Big questions. Brilliant ideas."}</span><span>01 <i /> 04</span></div>
    </div>
  );
}
