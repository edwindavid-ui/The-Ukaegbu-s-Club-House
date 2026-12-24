import {useState} from 'react';
import {AnimatePresence,motion,useMotionValue,useSpring} from 'motion/react';

type AgeBand='explorers'|'innovators';
type Props={onSelect:(band:AgeBand)=>void};

export default function Landing({onSelect}:Props){
 const [selected,setSelected]=useState<AgeBand|null>(null);
 const [parentsOpen,setParentsOpen]=useState(false);
 const pointerX=useMotionValue(0);const pointerY=useMotionValue(0);
 const x=useSpring(pointerX,{stiffness:70,damping:22,mass:.7});const y=useSpring(pointerY,{stiffness:70,damping:22,mass:.7});
 const move=(e:React.PointerEvent<HTMLElement>)=>{if(e.pointerType==='touch')return;const r=e.currentTarget.getBoundingClientRect();pointerX.set((e.clientX-r.left)/r.width-.5);pointerY.set((e.clientY-r.top)/r.height-.5)};
 const choose=(band:AgeBand)=>{setSelected(band);onSelect(band)};
 return <main className="landing" onPointerMove={move}>
  <div className="landing-grain" aria-hidden="true"/>
  <motion.div className="landing-atmosphere" style={{x,y}} aria-hidden="true"/>
  <header className="landing-header">
   <a className="wordmark" href="#home" aria-label="The Ukaegbu’s Club House home"><span className="wordmark-symbol"><i/><i/><i/></span><span>THE UKAEGBU’S<br/>CLUB HOUSE</span></a>
   <motion.button className="parent-link" onClick={()=>setParentsOpen(true)} whileHover={{y:-2}} whileTap={{scale:.97}}><span className="parent-dot"/>PARENT TRACKING <span className="parent-arrow">↗</span></motion.button>
  </header>
  <section className="landing-content" id="home">
   <motion.div className="landing-intro" initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:.8,ease:[.22,1,.36,1]}}>
    <span className="landing-overline"><span/> A PLACE TO GROW, WONDER & DISCOVER</span>
    <h1>The Ukaegbu’s<br/><em>Club House.</em></h1>
    <p className="landing-prompt">Choose your world.</p>
   </motion.div>
   <div className="age-choices">
    <motion.button aria-label="Choose Little Explorers, ages 5 to 7" className={`age-choice ${selected==='explorers'?'is-selected':''}`} onClick={()=>choose('explorers')} initial={{opacity:0,y:35}} animate={{opacity:1,y:0}} transition={{delay:.18,duration:.75,ease:[.22,1,.36,1]}} whileHover={{y:-7}} whileTap={{scale:.985}}>
     <span className="age-index">01 / LITTLE EXPLORERS</span><span className="age-number">05<span>—</span>07</span><span className="age-bottom"><span>AGES FIVE TO SEVEN</span><span className="age-enter">↗</span></span><span className="age-orbit orbit-one"/><span className="age-orbit orbit-two"/>
    </motion.button>
    <motion.button aria-label="Choose Young Innovators, ages 9 to 12" className={`age-choice age-choice-alt ${selected==='innovators'?'is-selected':''}`} onClick={()=>choose('innovators')} initial={{opacity:0,y:35}} animate={{opacity:1,y:0}} transition={{delay:.3,duration:.75,ease:[.22,1,.36,1]}} whileHover={{y:-7}} whileTap={{scale:.985}}>
     <span className="age-index">02 / YOUNG INNOVATORS</span><span className="age-number">09<span>—</span>12</span><span className="age-bottom"><span>AGES NINE TO TWELVE</span><span className="age-enter">↗</span></span><span className="age-orbit orbit-one"/><span className="age-orbit orbit-two"/>
    </motion.button>
   </div>
   <AnimatePresence>{selected&&<motion.div className="selection-note" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}}><span>AGE GROUP SELECTED</span><b>{selected==='explorers'?'Little Explorers · 5–7':'Young Innovators · 9–12'}</b><button onClick={()=>setSelected(null)} aria-label="Clear age selection">×</button></motion.div>}</AnimatePresence>
  </section>
  <footer className="landing-footer"><span>CURIOUS MINDS. BRIGHTER TOMORROWS.</span><span>MADE FOR THE JOY OF LEARNING <i>✳</i></span></footer>
  <AnimatePresence>{parentsOpen&&<motion.div className="parent-overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setParentsOpen(false)}><motion.section className="parent-panel" initial={{y:24,opacity:0}} animate={{y:0,opacity:1}} exit={{y:20,opacity:0}} onClick={e=>e.stopPropagation()}><button className="parent-close" onClick={()=>setParentsOpen(false)} aria-label="Close parent tracking">×</button><span className="landing-overline"><span/> FOR THE GROWN-UPS</span><h2>A little closer<br/><em>to their journey.</em></h2><p>Parent tracking will bring learning progress and milestones together in one calm, easy-to-follow space.</p><div className="parent-panel-rule"/><small>THE UKAEGBU’S CLUB HOUSE</small></motion.section></motion.div>}</AnimatePresence>
 </main>
}