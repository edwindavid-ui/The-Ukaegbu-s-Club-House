import {useRef,useState} from "react";
import {AnimatePresence,motion,useMotionValueEvent,useScroll,useTransform} from "motion/react";

const chapters=[
 {label:"01 · NOTICE",title:"Start with a spark.",copy:"A tiny question can become a whole new world. Follow the thing that makes you stop and wonder.",glyph:"✳",word:"WONDER"},
 {label:"02 · EXPLORE",title:"Go a little deeper.",copy:"Watch, listen, turn things around and find the patterns hiding inside everyday ideas.",glyph:"◉",word:"DISCOVER"},
 {label:"03 · MAKE",title:"Give an idea a shape.",copy:"Build, test, draw and experiment. Learning feels different when your hands join in.",glyph:"◇",word:"CREATE"},
 {label:"04 · PLAY",title:"Try. Learn. Try again.",copy:"Games and challenges make room for brave guesses, clever moves and happy discoveries.",glyph:"✦",word:"PLAY"}
];

export default function DiscoveryStory({age,onExplore}:{age:number;onExplore:()=>void}){
 const target=useRef<HTMLElement>(null);
 const [active,setActive]=useState(0);
 const {scrollYProgress}=useScroll({target,offset:["start start","end end"]});
 const rotateY=useTransform(scrollYProgress,[0,1],[-18,342]);
 const rotateX=useTransform(scrollYProgress,[0,.5,1],[12,-10,18]);
 const scale=useTransform(scrollYProgress,[0,.25,.55,.8,1],[.86,1.04,.94,1.08,1]);
 const drift=useTransform(scrollYProgress,[0,1],[24,-24]);
 const progress=useTransform(scrollYProgress,[0,1],[0,1]);
 useMotionValueEvent(scrollYProgress,"change",v=>setActive(Math.min(3,Math.floor(v*4))));
 return <section className="discovery-scroll" ref={target}>
  <div className="discovery-sticky">
   <div className="discovery-editorial">
    <small className="discovery-kicker">THE UKAEGBU’S CLUB HOUSE · AGES {age===5?"5—7":"9—12"}</small>
    <h1>Curiosity<br/><em>comes alive.</em></h1>
    <p>Not just another lesson. A little world to explore, make and play your way through.</p>
    <div className="discovery-chapter-index"><span>0{active+1}</span><i>/</i> 04 <b>{chapters[active].word}</b></div>
    <button className="discovery-cta" onClick={onExplore}>Enter the clubhouse <span>↗</span></button>
    <small className="discovery-scroll-hint">SCROLL TO EXPLORE <span>↓</span></small>
   </div>
   <div className="discovery-stage" aria-label="Animated curiosity object">
    <div className="discovery-halo halo-a"/><div className="discovery-halo halo-b"/>
    <motion.div className="discovery-object" style={{rotateY,rotateX,scale,y:drift}}>
     <div className="discovery-orbit orbit-one"/><div className="discovery-orbit orbit-two"/>
     <div className="discovery-globe">
      <div className="globe-shine"/>
      <AnimatePresence mode="wait">
       <motion.div key={active} className="discovery-glyph" initial={{opacity:0,scale:.45,rotate:-25,y:18}} animate={{opacity:1,scale:1,rotate:0,y:0}} exit={{opacity:0,scale:.55,rotate:25,y:-15}} transition={{duration:.42,ease:[.2,.8,.2,1]}}>{chapters[active].glyph}</motion.div>
      </AnimatePresence>
     </div>
     <span className="discovery-satellite satellite-one">✦</span><span className="discovery-satellite satellite-two">●</span><span className="discovery-satellite satellite-three">✳</span>
    </motion.div>
    <div className="discovery-stage-caption"><span>FIG. 0{active+1}</span><b>{chapters[active].word}</b><span>MADE FOR CURIOUS MINDS</span></div>
    <motion.div className="discovery-progress" style={{scaleX:progress}}/>
   </div>
  </div>
  <div className="discovery-chapters">
   {chapters.map((chapter,i)=><article className={"discovery-chapter "+(active===i?"chapter-active":"")} key={chapter.label}>
    <small>{chapter.label}</small><h2>{chapter.title}</h2><p>{chapter.copy}</p>
    <span className="chapter-number">0{i+1}</span>
   </article>)}
  </div>
 </section>;
}
