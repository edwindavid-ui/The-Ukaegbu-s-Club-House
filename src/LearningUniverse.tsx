type AgeBand = "explorers" | "innovators";

export default function LearningUniverse({ ageBand }: { ageBand: AgeBand }) {
  const young = ageBand === "explorers";
  return (
    <div className="nc-learning-universe lu-atelier" role="img" aria-label={`A layered, animated learning atelier with books and floating subject cards for ${young ? "Little Explorers" : "Young Innovators"}.`}>
      <div className="lu-stage" aria-hidden="true">
        <div className="lu-stage-glow" />
        <div className="lu-arc lu-arc-one" />
        <div className="lu-arc lu-arc-two" />
        <div className="lu-architectural-frame">
          <div className="lu-frame-column lu-frame-column-left" />
          <div className="lu-frame-column lu-frame-column-right" />
          <div className="lu-frame-cap" />
          <div className="lu-frame-shelf" />
        </div>
        <div className="lu-book-stack">
          <div className="lu-book lu-book-back"><span /></div>
          <div className="lu-book lu-book-middle"><span /></div>
          <div className="lu-book lu-book-front"><span /></div>
        </div>
        <div className="lu-open-book">
          <div className="lu-book-page lu-page-left"><i /><i /><i /></div>
          <div className="lu-book-page lu-page-right"><i /><i /><i /></div>
          <div className="lu-book-spine" />
        </div>
        <div className="lu-leaf lu-leaf-one"><i /><i /><i /></div>
        <div className="lu-leaf lu-leaf-two"><i /><i /><i /></div>
        <div className="lu-floating-card lu-card-science"><small>01 / SCIENCE</small><b>{young ? "Ask why." : "Look closer."}</b><span>Observe · discover</span></div>
        <div className="lu-floating-card lu-card-words"><small>02 / WORDS</small><b>Find meaning.</b><span>Read · express</span></div>
        <div className="lu-floating-card lu-card-making"><small>03 / MAKING</small><b>Build ideas.</b><span>Imagine · test</span></div>
        <div className="lu-orbit-dot lu-dot-one" />
        <div className="lu-orbit-dot lu-dot-two" />
        <div className="lu-orbit-dot lu-dot-three" />
      </div>
      <div className="lu-caption">
        <span>{young ? "A place for first discoveries" : "A studio for bigger questions"}</span>
        <b>LEARN / MAKE / WONDER</b>
      </div>
    </div>
  );
}
