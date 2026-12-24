import {useMemo, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';

type AgeBand='explorers'|'innovators';
type Props={onSelect:(band:AgeBand)=>void};

export default function Landing({onSelect}:Props){
 const [parentsOpen,setParentsOpen]=useState(false);
 const progress=useMemo(()=>{
  const read=(band:AgeBand)=>{try{return JSON.parse(localStorage.getItem(`ukaegbu-progress-${band}`)||'[]').length}catch{return 0}};
  return {explorers:read('explorers'),innovators:read('innovators')};
 },[]);
 const total=progress.explorers+progress.innovators;
 const choose=(band:AgeBand)=>onSelect(band);
 return <main className="landing" id="home">
  <header className="landing-header">
   <a className="wordmark" href="#home" aria-label="The Ukaegbu’s Club House home"><span className="wordmark-symbol" aria-hidden="true"><i/><i/><i/></span><span>THE UKAEGBU’S<br/>CLUB HOUSE</span></a>
   <button className="parent-link" onClick={()=>setParentsOpen(true)}><span className="parent-dot"/>PARENT SPACE <span aria-hidden="true">↗</span></button>
  </header>
  <section className="landing-content" aria-labelledby="welcome-title">
   <motion.div className="landing-intro" initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.65,ease:[.22,1,.36,1]}}>
    <span className="landing-overline"><span/> A LITTLE SPACE FOR BIG CURIOSITY</span>
    <h1 id="welcome-title">Every great idea<br/>starts with <em>wonder.</em></h1>
    <p className="landing-prompt">Choose your learning world</p>
   </motion.div>
   <div className="age-choices" aria-label="Choose an age group">
    <motion.button className="age-choice" onClick={()=>choose('explorers')} initial={{opacity:0,y:22}} animate={{opacity:1,y:0}} transition={{delay:.12,duration:.6,ease:[.22,1,.36,1]}} whileHover={{y:-5}} whileTap={{scale:.985}}>
     <span className="age-index">01 <i>·</i> LITTLE EXPLORERS</span>
     <span className="age-illustration explorer-art" aria-hidden="true"><span className="sun-disc"/><span className="hill hill-a"/><span className="hill hill-b"/><span className="sparkle">✳</span></span>
     <span className="age-number">5–7</span>
     <span className="age-bottom"><span>PLAY · NOTICE · DISCOVER</span><span className="age-enter" aria-hidden="true">↗</span></span>
    </motion.button>
    <motion.button className="age-choice age-choice-alt" onClick={()=>choose('innovators')} initial={{opacity:0,y:22}} animate={{opacity:1,y:0}} transition={{delay:.22,duration:.6,ease:[.22,1,.36,1]}} whileHover={{y:-5}} whileTap={{scale:.985}}>
     <span className="age-index">02 <i>·</i> YOUNG INNOVATORS</span>
     <span className="age-illustration innovator-art" aria-hidden="true"><span className="orbit orbit-a"/><span className="orbit orbit-b"/><span className="orbit-core">✳</span><span className="orbit-dot"/></span>
     <span className="age-number">9–12</span>
     <span className="age-bottom"><span>QUESTION · CREATE · SOLVE</span><span className="age-enter" aria-hidden="true">↗</span></span>
    </motion.button>
   </div>
   <p className="landing-reassurance">A world made for their age, their pace and their kind of curious.</p>
  </section>
  <footer className="landing-footer"><span>CURIOUS MINDS. BRIGHTER TOMORROWS.</span><span>MADE FOR THE JOY OF LEARNING <i>✳</i></span></footer>
  <AnimatePresence>{parentsOpen&&<motion.div className="parent-overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setParentsOpen(false)}><motion.section role="dialog" aria-modal="true" aria-labelledby="parent-title" className="parent-panel" initial={{y:18,opacity:0}} animate={{y:0,opacity:1}} exit={{y:12,opacity:0}} onClick={e=>e.stopPropagation()}><button className="parent-close" onClick={()=>setParentsOpen(false)} aria-label="Close parent space">×</button><span className="landing-overline"><span/> FOR THE GROWN-UPS</span><h2 id="parent-title">Their curiosity,<br/><em>at a glance.</em></h2><p>Learning progress saved on this device.</p><div className="parent-progress"><span>Little Explorers <b>{progress.explorers} completed</b></span><span>Young Innovators <b>{progress.innovators} completed</b></span></div><div className="parent-total"><strong>{total}</strong><span>DISCOVERIES COMPLETED</span></div><small>Progress stays on this device. No child account required.</small></motion.section></motion.div>}</AnimatePresence>
 </main>
}
