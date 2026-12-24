import {useEffect,useState} from 'react';
import {AnimatePresence,motion,useReducedMotion} from 'motion/react';

const GLYPHS='ABCDEFGHJKLMNPQRSTUVWXYZ23456789@#$%';
export function DecodeText({text}:{text:string}){
 const [display,setDisplay]=useState(text);
 useEffect(()=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){setDisplay(text);return;}
  let step=0;
  const tick=()=>{step+=1;setDisplay(text.split('').map((char,index)=>char===' '? ' ':index<step?char:GLYPHS[(index*13+step*7)%GLYPHS.length]).join(''));if(step>=text.length)window.clearInterval(timer)};
  setDisplay(text.split('').map((char,index)=>char===' '?' ':GLYPHS[(index*13+5)%GLYPHS.length]).join(''));
  const timer=window.setInterval(tick,24);
  return()=>window.clearInterval(timer);
 },[text]);
 return <span aria-label={text}>{display.split('').map((char,index)=><span key={index} aria-hidden="true">{char}</span>)}</span>;
}
export function Odometer({value}:{value:number|string}){
 const reduce=useReducedMotion();
 const digits=String(value).split('');
 return <span className="odometer" aria-label={String(value)}>{digits.map((digit,index)=><span className="odometer-window" key={index}><motion.span key={`${index}-${digit}-${String(value)}`} initial={reduce?false:{y:'110%'}} animate={{y:0}} transition={reduce?{duration:0}:{type:'spring',stiffness:360,damping:27,delay:index*.035}}>{digit}</motion.span></span>)}</span>;
}
export function DrawnCheck({size=18}:{size?:number}){
 const reduce=useReducedMotion();
 return <motion.svg className="drawn-check" width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" initial={reduce?"show":"hidden"} animate="show">
  <motion.circle cx="12" cy="12" r="9.2" stroke="currentColor" strokeWidth="1.8" variants={{hidden:{pathLength:0},show:{pathLength:1}}} transition={reduce?{duration:0}:{duration:.32,ease:'easeOut'}}/>
  <motion.path d="m7.4 12.2 3.1 3.1 6.4-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" variants={{hidden:{pathLength:0},show:{pathLength:1}}} transition={reduce?{duration:0}:{duration:.28,delay:.2,ease:'easeOut'}}/>
 </motion.svg>;
}
export type ClubToast={id:string;title:string;message:string};
export function ToastStack({items}:{items:ClubToast[]}){
 const reduce=useReducedMotion();
 return <aside className="toast-stack" aria-live="polite" aria-relevant="additions text"> <AnimatePresence initial={false}>{items.slice(-3).map((item,index)=><motion.article layout key={item.id} className="club-toast" initial={{opacity:0,y:reduce?0:22,scale:reduce?1:.94}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:reduce?0:12,scale:1,height:0,marginBottom:0}} transition={reduce?{duration:0}:{type:'spring',stiffness:380,damping:30}} style={{zIndex:index+1}}><DrawnCheck size={20}/><span><b>{item.title}</b><small>{item.message}</small></span></motion.article>)}</AnimatePresence></aside>;
}
