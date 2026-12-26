import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Suspense, useMemo, useState } from "react";
import { Color } from "three";
import "./topic-visual-story.css";

type Props = { lessonId: string; title: string; tag: string; image?: string; ageBand: "explorers" | "innovators" };
type Theme = { primary: string; secondary: string; accent: string; kind: "orbit" | "growth" | "geometry" | "circuit" | "ecosystem" | "data" | "city" | "language" };
const THEMES: Record<string, Theme> = {
  water:{primary:"#4e9fb0",secondary:"#c1e5e6",accent:"#f0c36d",kind:"orbit"},
  weather:{primary:"#688eaf",secondary:"#d8e5ed",accent:"#e6bd6b",kind:"orbit"},
  space:{primary:"#5368a5",secondary:"#b6c7ef",accent:"#eacb80",kind:"orbit"},
  plants:{primary:"#4e9568",secondary:"#b9d7a1",accent:"#e9c879",kind:"growth"},
  foodweb:{primary:"#57865b",secondary:"#c0d9a0",accent:"#d99a68",kind:"ecosystem"},
  habitats:{primary:"#57865b",secondary:"#c0d9a0",accent:"#d99a68",kind:"ecosystem"},
  "nigerian-ecosystems":{primary:"#548568",secondary:"#b6d5a6",accent:"#dfb66c",kind:"ecosystem"},
  fractions:{primary:"#b77e52",secondary:"#e8c99c",accent:"#7f9cae",kind:"geometry"},
  shapes:{primary:"#8d79b1",secondary:"#d5c8ed",accent:"#e4bd70",kind:"geometry"},
  electricity:{primary:"#b98d46",secondary:"#f0d28a",accent:"#7bb4c1",kind:"circuit"},
  coding:{primary:"#5c7fa7",secondary:"#b6d0e7",accent:"#d9b36a",kind:"circuit"},
  engineering:{primary:"#b27c55",secondary:"#e4c39d",accent:"#7da5a0",kind:"geometry"},
  "engineering-design":{primary:"#b27c55",secondary:"#e4c39d",accent:"#7da5a0",kind:"geometry"},
  money:{primary:"#b58b4c",secondary:"#e8d29d",accent:"#6d9b7a",kind:"city"},
  "creative-economics":{primary:"#b58b4c",secondary:"#e8d29d",accent:"#6d9b7a",kind:"city"},
  "data-detectives":{primary:"#668caf",secondary:"#c5d9e8",accent:"#e3b96d",kind:"data"},
  "digital-citizenship":{primary:"#668caf",secondary:"#c5d9e8",accent:"#e3b96d",kind:"circuit"},
  nigeria:{primary:"#5e9674",secondary:"#c0d8b2",accent:"#d6ad67",kind:"ecosystem"},
  farming:{primary:"#63945e",secondary:"#c8dca5",accent:"#d7ad68",kind:"growth"},
  animals:{primary:"#63945e",secondary:"#c8dca5",accent:"#d7ad68",kind:"ecosystem"},
  materials:{primary:"#a67f65",secondary:"#ddc7b2",accent:"#7fa4b3",kind:"geometry"},
  forces:{primary:"#718ca7",secondary:"#c5d5e2",accent:"#d9ae68",kind:"orbit"},
  stories:{primary:"#9a7aab",secondary:"#d9c6e3",accent:"#d9ad67",kind:"language"},
  french:{primary:"#8e79aa",secondary:"#d7c9e5",accent:"#d9ad67",kind:"language"},
  languages:{primary:"#8e79aa",secondary:"#d7c9e5",accent:"#d9ad67",kind:"language"},
  music:{primary:"#9a79a9",secondary:"#d7c4e3",accent:"#e0b66e",kind:"orbit"},
  art:{primary:"#ad795f",secondary:"#e2c3a7",accent:"#7e9d9b",kind:"geometry"},
  movement:{primary:"#6a9a87",secondary:"#c3dfd1",accent:"#e1b76e",kind:"orbit"},
  citizenship:{primary:"#6d8d9c",secondary:"#c7d9df",accent:"#d8b16b",kind:"city"},
  health:{primary:"#659783",secondary:"#c3dfcf",accent:"#e1b76e",kind:"growth"},
  measurement:{primary:"#7c88ae",secondary:"#cdd3e9",accent:"#e2b86d",kind:"data"},
};

function Model({ theme, onSelect }: { theme: Theme; onSelect: (value:string)=>void }) {
  const objects = useMemo(() => {
    if (theme.kind === "growth") return [{label:"Seed",x:-1.4,y:.2,z:0,shape:"sphere"},{label:"Roots",x:0,y:-.75,z:0,shape:"cone"},{label:"Leaves",x:1.35,y:.65,z:0,shape:"sphere"}];
    if (theme.kind === "geometry") return [{label:"Structure",x:-1.3,y:0,z:0,shape:"box"},{label:"Measure",x:0,y:.8,z:0,shape:"torus"},{label:"Test",x:1.35,y:-.1,z:0,shape:"cone"}];
    if (theme.kind === "circuit") return [{label:"Power",x:-1.35,y:0,z:0,shape:"cylinder"},{label:"Path",x:0,y:.7,z:0,shape:"torus"},{label:"Output",x:1.35,y:0,z:0,shape:"sphere"}];
    if (theme.kind === "ecosystem") return [{label:"Producer",x:-1.35,y:-.1,z:0,shape:"cone"},{label:"Consumer",x:0,y:.8,z:0,shape:"sphere"},{label:"Habitat",x:1.35,y:-.1,z:0,shape:"cylinder"}];
    if (theme.kind === "data") return [{label:"Collect",x:-1.35,y:-.1,z:0,shape:"cylinder"},{label:"Compare",x:0,y:.7,z:0,shape:"box"},{label:"Explain",x:1.35,y:-.1,z:0,shape:"cylinder"}];
    if (theme.kind === "city") return [{label:"Budget",x:-1.35,y:0,z:0,shape:"box"},{label:"Choice",x:0,y:.8,z:0,shape:"cylinder"},{label:"Outcome",x:1.35,y:0,z:0,shape:"box"}];
    if (theme.kind === "language") return [{label:"Listen",x:-1.35,y:0,z:0,shape:"sphere"},{label:"Meaning",x:0,y:.8,z:0,shape:"torus"},{label:"Express",x:1.35,y:0,z:0,shape:"sphere"}];
    return [{label:"Observe",x:-1.35,y:0,z:0,shape:"sphere"},{label:"Connect",x:0,y:.8,z:0,shape:"torus"},{label:"Discover",x:1.35,y:0,z:0,shape:"sphere"}];
  },[theme.kind]);
  const color = new Color(theme.primary);
  return <group>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-1.25,0]} receiveShadow><circleGeometry args={[3.2,64]}/><meshStandardMaterial color="#203b37" roughness={.88}/></mesh>
    <mesh position={[0,0,0]}><icosahedronGeometry args={[.72,2]}/><meshStandardMaterial color={theme.secondary} roughness={.28} metalness={.18}/></mesh>
    <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[1.08,.035,12,72]}/><meshStandardMaterial color={theme.accent} metalness={.55} roughness={.3}/></mesh>
    {objects.map((item,index)=><group key={item.label} position={[item.x,item.y,item.z]} onClick={()=>onSelect(item.label)}>
      {item.shape==="sphere"&&<mesh castShadow><sphereGeometry args={[.42,32,24]}/><meshStandardMaterial color={index===1?theme.accent:color} roughness={.3} metalness={.18}/></mesh>}
      {item.shape==="box"&&<mesh castShadow rotation={[.18,index*.3,.12]}><boxGeometry args={[.72,.72,.72]}/><meshStandardMaterial color={index===1?theme.accent:color} roughness={.35}/></mesh>}
      {item.shape==="cone"&&<mesh castShadow rotation={[.12,0,.1]}><coneGeometry args={[.46,.92,8]}/><meshStandardMaterial color={index===1?theme.accent:color} roughness={.4}/></mesh>}
      {item.shape==="cylinder"&&<mesh castShadow><cylinderGeometry args={[.38,.48,.85,24]}/><meshStandardMaterial color={index===1?theme.accent:color} roughness={.38}/></mesh>}
      {item.shape==="torus"&&<mesh castShadow rotation={[Math.PI/2,.2,0]}><torusGeometry args={[.42,.14,16,40]}/><meshStandardMaterial color={index===1?theme.accent:color} roughness={.32}/></mesh>}
      <mesh position={[0,-.62,0]}><sphereGeometry args={[.06,12,12]}/><meshBasicMaterial color={theme.accent}/></mesh>
    </group>)}
    <ambientLight intensity={1.15}/><directionalLight position={[4,7,5]} intensity={2.1}/>
  </group>;
}

function themeFor(lessonId:string,tag:string):Theme{
  if(THEMES[lessonId])return THEMES[lessonId];
  const subject=tag.toLowerCase();
  if(/math|data|measurement|number|statistics/.test(subject))return {primary:"#7188ad",secondary:"#cbd9eb",accent:"#e4bb70",kind:"data"};
  if(/money|econom|business|enterprise|finance/.test(subject))return {primary:"#b58b4c",secondary:"#e8d29d",accent:"#6d9b7a",kind:"city"};
  if(/comput|digital|technology|electric/.test(subject))return {primary:"#668caf",secondary:"#c5d9e8",accent:"#e3b96d",kind:"circuit"};
  if(/biology|ecology|geography|environment|living|habitat|farming/.test(subject))return {primary:"#57865b",secondary:"#c0d9a0",accent:"#d99a68",kind:"ecosystem"};
  if(/language|english|literacy|french|story/.test(subject))return {primary:"#8e79aa",secondary:"#d7c9e5",accent:"#d9ad67",kind:"language"};
  if(/art|design|engineering|material|craft/.test(subject))return {primary:"#ad795f",secondary:"#e2c3a7",accent:"#7e9d9b",kind:"geometry"};
  if(/health|physical|movement|music|sound/.test(subject))return {primary:"#659783",secondary:"#c3dfcf",accent:"#e1b76e",kind:"growth"};
  return {primary:"#668f83",secondary:"#c6dcd2",accent:"#e0b66d",kind:"orbit"};
}
export default function TopicVisualStory({lessonId,title,tag,image,ageBand}:Props){
  const theme=themeFor(lessonId,tag);
  const [selected,setSelected]=useState("Observe");
  const description=ageBand==="explorers"?"Drag the model to look around. Tap an object to explore it.":"Rotate the model and select each part to examine how the ideas connect.";
  return <section className="topic-visual-story" aria-label={"Interactive 3D visual story for "+title}>
    <div className="topic-visual-heading"><div><span>EXPLORE THE IDEA</span><h2>{title}</h2><p>{description}</p></div><span className="topic-visual-subject">{tag}</span></div>
    <div className="topic-visual-stage">
      <div className="topic-visual-canvas" data-lenis-prevent><Canvas frameloop="demand" dpr={[1,1.25]} camera={{position:[5,4.3,6],fov:42}} gl={{antialias:false,alpha:false,powerPreference:"low-power"}}><color attach="background" args={["#182f2d"]}/><Suspense fallback={null}><Model theme={theme} onSelect={setSelected}/><OrbitControls makeDefault enableDamping dampingFactor={.1} minDistance={4.5} maxDistance={10} maxPolarAngle={Math.PI/2.05}/></Suspense></Canvas><span className="topic-visual-canvas-label">DRAG · ROTATE · SELECT</span></div>
      <div className="topic-visual-detail"><span>SELECTED DETAIL</span><strong>{selected}</strong><p>{selected==="Observe"?"Start by noticing the parts, patterns and changes in this topic.":selected==="Connect"?"Look for the relationship between the parts. Explain what changes when one part changes.":selected==="Discover"?"Use what you can see to make a prediction, then check it against evidence.":selected==="Seed"?"A seed contains a young plant and stored food. Suitable water, oxygen and warmth can begin germination.":selected==="Roots"?"Roots anchor many plants and absorb water and mineral nutrients from the soil.":selected==="Leaves"?"Leaves capture light energy. Many plants use photosynthesis to make sugars.":selected==="Structure"?"Look at how the parts fit together. A useful model makes the important structure easier to inspect.":selected==="Measure"?"Choose a suitable unit, measure carefully and record the result with its unit.":selected==="Test"?"Change one feature at a time where possible and compare the result fairly.":selected==="Power"?"An energy source provides the input needed for a system to work.":selected==="Path"?"A complete path allows the parts of a system to interact. A break can stop the process.":selected==="Output"?"Observe the result and explain which input or process produced it.":selected==="Producer"?"Producers such as green plants capture energy and form the base of many food webs.":selected==="Consumer"?"Consumers obtain energy by eating plants or other organisms.":selected==="Habitat"?"A habitat provides the conditions and resources organisms need to survive.":selected==="Collect"?"Collect information using a clear question and a fair, consistent method.":selected==="Compare"?"Organise the results so that similarities, differences and patterns can be checked.":selected==="Explain"?"A good conclusion uses evidence and also states what the data cannot prove.":selected==="Budget"?"A budget compares money coming in with planned spending and saving.":selected==="Choice"?"Compare the cost, benefit and risk before making a financial decision.":selected==="Outcome"?"Check the result against the plan. Revenue minus costs gives profit or loss.":selected==="Listen"?"Listen for the sounds and patterns before trying to repeat a new word or phrase.":selected==="Meaning"?"Use the surrounding sentence and reliable definitions to understand a word.":"Practise expressing the idea clearly, then check whether your listener understands."}</p></div>
    </div>
    {image&&<figure className="topic-visual-reference"><img src={image} alt={"Real-world visual reference for "+title} loading="lazy" onError={event=>{event.currentTarget.closest("figure")?.setAttribute("hidden","true")}}/><figcaption>Real-world reference · {title}</figcaption></figure>}
  </section>;
}
