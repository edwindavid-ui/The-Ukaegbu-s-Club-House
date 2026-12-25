import {useMemo, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {DecodeText,Odometer} from './ReferenceMotion';
import {Glass} from '@samasante/liquid-glass';

type AgeBand='explorers'|'innovators';
type Props={onSelect:(band:AgeBand)=>void};

export default function Landing({onSelect}:Props){
 const [parentsOpen,setParentsOpen]=useState(false);
 const readStats=()=>{
  const read=(band:AgeBand)=>{try{return JSON.parse(localStorage.getItem(`ukaegbu-progress-${band}`)||'[]') as string[]}catch{return []}};
  const events=(band:AgeBand)=>{try{return JSON.parse(localStorage.getItem(`ukaegbu-activity-${band}`)||'[]') as any[]}catch{return []}};
  const explorerEvents=events('explorers'),innovatorEvents=events('innovators'),all=[...explorerEvents,...innovatorEvents];
  const quizzes=all.filter(e=>e.type==='quiz'),correct=quizzes.filter(e=>e.correct).length;
  const completed=all.filter(e=>e.type==='completed');
  const activities=all.filter(e=>e.type==='activity');
  const seconds=completed.reduce((sum,e)=>sum+Number(e.secondsSpent||0),0);
  const recent=[...completed,...activities].sort((x,y)=>Number(y.completedAt||0)-Number(x.completedAt||0)).slice(0,4);
  return {explorers:read('explorers').length,innovators:read('innovators').length,total:read('explorers').length+read('innovators').length,quizzes:quizzes.length,activities:activities.length,accuracy:quizzes.length?Math.round(correct/quizzes.length*100):0,minutes:Math.round(seconds/60),recent};
 };
 const [stats,setStats]=useState(readStats);
 const openParents=()=>{setStats(readStats());setParentsOpen(true)};
 const choose=(band:AgeBand)=>onSelect(band);
 return <main className="landing" id="home">
  <header className="landing-header">
   <a className="wordmark" href="#home" aria-label="The Ukaegbu’s Club House home"><span className="wordmark-symbol" aria-hidden="true"><i/><i/><i/></span><span>THE UKAEGBU’S<br/>CLUB HOUSE</span></a>
   <button className="parent-link" onClick={openParents}><span className="parent-dot"/>PARENT SPACE <span aria-hidden="true">↗</span></button>
  </header>
  <section className="landing-content" aria-labelledby="welcome-title">
   <motion.div className="landing-intro" initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.65,ease:[.22,1,.36,1]}}>
    <span className="landing-overline"><span/> A LITTLE SPACE FOR BIG CURIOSITY</span>
    <h1 id="welcome-title"><DecodeText text="Every great idea"/><br/>starts with <em><DecodeText text="wonder."/></em></h1>
    <p className="landing-prompt">Choose your learning world</p>
   </motion.div>
   <div className="age-choices" aria-label="Choose an age group">
    <Glass className="age-choice-glass" optics={{strength:.13,depth:.86,curvature:.24,dispersion:.12,bend:.24,sheen:1.05,frost:1.1}}><motion.button className="age-choice" onClick={()=>choose('explorers')} initial={{opacity:0,y:22}} animate={{opacity:1,y:0}} transition={{delay:.12,duration:.6,ease:[.22,1,.36,1]}} whileHover={{y:-5}} whileTap={{scale:.985}}>
     <span className="age-index">01 <i>·</i> LITTLE EXPLORERS</span><span className="guide-avatar-fan" aria-hidden="true"><i className="fan-face fan-face-one"/><i className="fan-face fan-face-two"/><i className="fan-face fan-face-three"/></span>
     <span className="age-illustration explorer-art" aria-hidden="true"><span className="sun-disc"/><span className="hill hill-a"/><span className="hill hill-b"/><span className="sparkle" aria-hidden="true"/></span>
     <span className="age-number">5–7</span>
     <span className="age-bottom"><span>PLAY · NOTICE · DISCOVER</span><span className="age-enter" aria-hidden="true">↗</span></span>
    </motion.button></Glass>
    <Glass className="age-choice-glass" optics={{strength:.13,depth:.86,curvature:.24,dispersion:.12,bend:.24,sheen:1.05,frost:1.1}}><motion.button className="age-choice age-choice-alt" onClick={()=>choose('innovators')} initial={{opacity:0,y:22}} animate={{opacity:1,y:0}} transition={{delay:.22,duration:.6,ease:[.22,1,.36,1]}} whileHover={{y:-5}} whileTap={{scale:.985}}>
     <span className="age-index">02 <i>·</i> YOUNG INNOVATORS</span><span className="guide-avatar-fan" aria-hidden="true"><i className="fan-face fan-face-one"/><i className="fan-face fan-face-two"/><i className="fan-face fan-face-three"/></span>
     <span className="age-illustration innovator-art" aria-hidden="true"><span className="orbit orbit-a"/><span className="orbit orbit-b"/><span className="orbit-core" aria-hidden="true"/><span className="orbit-dot"/></span>
     <span className="age-number">9–12</span>
     <span className="age-bottom"><span>QUESTION · CREATE · SOLVE</span><span className="age-enter" aria-hidden="true">↗</span></span>
    </motion.button></Glass>
   </div>
   <p className="landing-reassurance">A world made for their age, their pace and their kind of curious.</p>
  </section>
  <footer className="landing-footer"><span>CURIOUS MINDS. BRIGHTER TOMORROWS.</span><span>MADE FOR THE JOY OF LEARNING <i className="footer-mark" aria-hidden="true"/></span></footer>
  <AnimatePresence>{parentsOpen&&<motion.div className="parent-overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setParentsOpen(false)}><motion.section role="dialog" aria-modal="true" aria-labelledby="parent-title" className="parent-panel" initial={{y:18,opacity:0}} animate={{y:0,opacity:1}} exit={{y:12,opacity:0}} onClick={e=>e.stopPropagation()}><button className="parent-close" onClick={()=>setParentsOpen(false)} aria-label="Close parent space">×</button><span className="landing-overline"><span/> FOR THE GROWN-UPS</span><h2 id="parent-title">Their curiosity,<br/><em>at a glance.</em></h2><p>Learning progress saved on this device.</p><div className="parent-progress"><span>Little Explorers <b>{stats.explorers} completed</b></span><span>Young Innovators <b>{stats.innovators} completed</b></span></div><div className="parent-metrics"><div><strong><Odometer value={stats.quizzes}/></strong><span>QUIZ ATTEMPTS</span></div><div><strong><Odometer value={stats.quizzes?stats.accuracy+'%':'—'}/></strong><span>ANSWER ACCURACY</span></div><div><strong><Odometer value={stats.activities}/></strong><span>ACTIVITIES TRIED</span></div><div><strong><Odometer value={`${stats.minutes}m`}/></strong><span>RECORDED LEARNING TIME</span></div></div><div className="parent-total"><strong><Odometer value={stats.total}/></strong><span>DISCOVERIES COMPLETED</span></div><div className="parent-recent"><b>RECENT ACTIVITY</b>{stats.recent.length?stats.recent.map((item:any,i:number)=><span key={item.topicId+'-'+i}>{item.title}<small>{item.type==='activity'?'Activity tried':'Discovery completed'} · {new Date(item.completedAt).toLocaleDateString()}</small></span>):<p>Completed lessons and quiz practice will appear here as children explore.</p>}</div><small>Progress stays on this device. No child account required. Time is an estimate based on lesson sessions.</small></motion.section></motion.div>}</AnimatePresence>
 </main>
}
