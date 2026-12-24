import {useRef,useState} from "react";
import {Canvas,useFrame} from "@react-three/fiber";
import {Float,MeshDistortMaterial,PerspectiveCamera,Sparkles,Text} from "@react-three/drei";
import * as THREE from "three";
import {motion,useMotionValueEvent,useScroll,useTransform} from "motion/react";

const chapters=[
 {label:"01 · NOTICE",title:"Start with a spark.",copy:"A tiny question can become a whole new world. Follow the thing that makes you stop and wonder.",word:"WONDER",scene:"wonder"},
 {label:"02 · EXPLORE",title:"Go a little deeper.",copy:"Look closer, turn things around and find the patterns hiding inside the world around you.",word:"DISCOVER",scene:"explore"},
 {label:"03 · MAKE",title:"Give an idea a shape.",copy:"Build, test, draw and experiment. Learning feels different when your hands join in.",word:"CREATE",scene:"make"},
 {label:"04 · PLAY",title:"Try. Learn. Try again.",copy:"Games and challenges make room for brave guesses, clever moves and happy discoveries.",word:"PLAY",scene:"play"}
];
function Gear({position,scale=1,speed=1}:{position:[number,number,number];scale?:number;speed?:number}){const ref=useRef<THREE.Group>(null);useFrame((_,d)=>{if(ref.current)ref.current.rotation.z+=d*.24*speed});return <group ref={ref} position={position} scale={scale}><mesh><cylinderGeometry args={[.48,.48,.13,12]}/><meshStandardMaterial color="#b96a32" metalness={.82} roughness={.3}/></mesh><mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[.34,.055,8,12]}/><meshStandardMaterial color="#f5c27c" metalness={.8} roughness={.25}/></mesh><mesh><cylinderGeometry args={[.12,.12,.2,12]}/><meshStandardMaterial color="#32180d" metalness={.6}/></mesh></group>}
function Clubhouse(){const ref=useRef<THREE.Group>(null);useFrame((s)=>{if(ref.current){ref.current.rotation.y=Math.sin(s.clock.elapsedTime*.24)*.13;ref.current.position.y=-.12+Math.sin(s.clock.elapsedTime*.8)*.035}});return <group ref={ref}>
 <mesh position={[0,-1.18,0]} rotation={[-Math.PI/2,0,0]}><cylinderGeometry args={[2.25,2.45,.28,64]}/><meshStandardMaterial color="#28150e" metalness={.55} roughness={.58}/></mesh>
 <mesh position={[0,-.28,0]}><boxGeometry args={[1.45,1.55,1.15]}/><meshStandardMaterial color="#71351d" roughness={.38}/></mesh>
 <mesh position={[0,.78,0]} rotation={[0,Math.PI/4,0]}><coneGeometry args={[1.12,.9,4]}/><meshStandardMaterial color="#e87829" metalness={.3} roughness={.4}/></mesh>
 <mesh position={[0,-.28,.59]}><boxGeometry args={[.34,.62,.05]}/><meshStandardMaterial color="#26130c" roughness={.3}/></mesh>
 {[-.43,.43].map(x=><mesh key={x} position={[x,.05,.59]}><boxGeometry args={[.25,.34,.06]}/><meshStandardMaterial color="#ffb34e" emissive="#ff6a1f" emissiveIntensity={2.8}/></mesh>)}
 <mesh position={[0,1.3,0]}><sphereGeometry args={[.12,16,16]}/><meshStandardMaterial color="#ffbf69" emissive="#ff6a1f" emissiveIntensity={2}/></mesh>
 <Gear position={[-1.35,-.65,.05]} scale={.8}/><Gear position={[1.35,-.68,.05]} scale={.66} speed={-1}/>
 <mesh position={[0,-1.01,.01]}><torusGeometry args={[1.72,.035,8,64]}/><meshStandardMaterial color="#e7a04a" metalness={.9}/></mesh>
 </group>}
function Scene({active}:{active:number}){const group=useRef<THREE.Group>(null);useFrame((s,d)=>{if(group.current){group.current.rotation.y+=d*(active===1?.12:.055);group.current.rotation.x=Math.sin(s.clock.elapsedTime*.25)*.035}});return <>
 <PerspectiveCamera makeDefault position={[0,0,7.3]} fov={34}/><ambientLight intensity={.8}/><pointLight position={[2,3,4]} intensity={65} color="#ff9b4b"/><pointLight position={[-4,-1,2]} intensity={28} color="#c45b28"/><spotLight position={[0,5,3]} intensity={55} angle={.55} penumbra={1} color="#ffe0ad"/>
 <group ref={group}>
  <Float speed={1.1} rotationIntensity={.08} floatIntensity={.22}><Clubhouse/></Float>
  <mesh rotation={[Math.PI/2.5,0,.2]}><torusGeometry args={[2.7,.018,8,120]}/><meshStandardMaterial color="#f4b36c" metalness={.9} emissive="#9c421b" emissiveIntensity={.4}/></mesh>
  <mesh rotation={[.9,.4,-.4]}><torusGeometry args={[2.95,.012,8,120]}/><meshStandardMaterial color="#d17a43" metalness={.8}/></mesh>
  <Float speed={1.8} floatIntensity={.55}><mesh position={[-2.05,1.3,.2]}><octahedronGeometry args={[.22,0]}/><meshStandardMaterial color="#ffb45e" metalness={.55} roughness={.2} emissive="#7d2c10"/></mesh></Float>
  <Float speed={1.4} floatIntensity={.4}><mesh position={[2.05,-1.2,.3]}><icosahedronGeometry args={[.2,0]}/><meshStandardMaterial color="#e8d1ad" metalness={.7} roughness={.25}/></mesh></Float>
 </group>
 <Sparkles count={active===2?100:70} scale={[7,5,3]} size={2.1} speed={.28} color="#ffb56d" opacity={.72}/>
 </>}
export default function DiscoveryStory({age,onExplore}:{age:number;onExplore:()=>void}){
 const target=useRef<HTMLElement>(null);const [active,setActive]=useState(0);const {scrollYProgress}=useScroll({target,offset:["start start","end end"]});
 const progress=useTransform(scrollYProgress,[0,1],[0,1]);useMotionValueEvent(scrollYProgress,"change",v=>setActive(Math.min(3,Math.floor(v*4))));
 return <section className="discovery-scroll" ref={target}>
  <div className="discovery-sticky">
   <div className="discovery-editorial"><small className="discovery-kicker">THE UKAEGBU’S CLUB HOUSE · AGES {age===5?"5—7":"9—12"}</small><h1>Curiosity<br/><em>comes alive.</em></h1><p>A world of big ideas, little experiments and brilliant discoveries — made for the way young minds grow.</p><div className="discovery-chapter-index"><span>0{active+1}</span><i>/</i> 04 <b>{chapters[active].word}</b></div><button className="discovery-cta" onClick={onExplore}>Enter the clubhouse <span>↗</span></button><small className="discovery-scroll-hint">SCROLL TO EXPLORE <span>↓</span></small></div>
   <div className="discovery-stage"><div className="discovery-stage-glow"/><div className="discovery-canvas"><Canvas dpr={[1,1.6]} gl={{antialias:true,alpha:true}}><Scene active={active}/></Canvas></div><div className="discovery-stage-caption"><span>THE LITTLE HOUSE OF BIG IDEAS</span><b>{chapters[active].word}</b></div><motion.div className="discovery-progress" style={{scaleX:progress}}/></div>
  </div>
  <div className="discovery-chapters">{chapters.map((c,i)=><article className={"discovery-chapter "+(active===i?"chapter-active":"")} key={c.label}><small>{c.label}</small><h2>{c.title}</h2><p>{c.copy}</p><span className="chapter-number">0{i+1}</span></article>)}</div>
 </section>;
}
