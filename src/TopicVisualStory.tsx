import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useState } from "react";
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

function Model({ theme, selected, onSelect }: { theme: Theme; selected:string; onSelect: (value:string)=>void }) {
  const objects = useMemo(() => {
    if (theme.kind === "growth") return [{label:"Seed",x:-1.55,y:.15,z:0,shape:"sphere"},{label:"Roots",x:-.75,y:-.7,z:0,shape:"cone"},{label:"Stem",x:0,y:.15,z:0,shape:"cylinder"},{label:"Leaves",x:.9,y:.75,z:0,shape:"sphere"},{label:"Flower",x:1.55,y:.1,z:0,shape:"sphere"}];
    if (theme.kind === "geometry") return [{label:"Foundation",x:-1.55,y:-.2,z:0,shape:"box"},{label:"Structure",x:-.75,y:.45,z:0,shape:"box"},{label:"Measure",x:0,y:.85,z:0,shape:"torus"},{label:"Load",x:.8,y:.35,z:0,shape:"cylinder"},{label:"Test",x:1.55,y:-.2,z:0,shape:"cone"}];
    if (theme.kind === "circuit") return [{label:"Power",x:-1.55,y:0,z:0,shape:"cylinder"},{label:"Switch",x:-.75,y:.65,z:0,shape:"box"},{label:"Path",x:0,y:.7,z:0,shape:"torus"},{label:"Resistor",x:.8,y:.15,z:0,shape:"cylinder"},{label:"Output",x:1.55,y:0,z:0,shape:"sphere"}];
    if (theme.kind === "ecosystem") return [{label:"Soil",x:-1.55,y:-.25,z:0,shape:"cylinder"},{label:"Producer",x:-.75,y:.25,z:0,shape:"cone"},{label:"Consumer",x:0,y:.8,z:0,shape:"sphere"},{label:"Decomposer",x:.8,y:.25,z:0,shape:"cylinder"},{label:"Habitat",x:1.55,y:-.15,z:0,shape:"box"}];
    if (theme.kind === "data") return [{label:"Question",x:-1.55,y:-.1,z:0,shape:"sphere"},{label:"Collect",x:-.75,y:.25,z:0,shape:"cylinder"},{label:"Compare",x:0,y:.7,z:0,shape:"box"},{label:"Pattern",x:.8,y:.25,z:0,shape:"cylinder"},{label:"Explain",x:1.55,y:-.1,z:0,shape:"sphere"}];
    if (theme.kind === "city") return [{label:"Income",x:-1.55,y:-.1,z:0,shape:"box"},{label:"Budget",x:-.75,y:.5,z:0,shape:"box"},{label:"Choice",x:0,y:.85,z:0,shape:"cylinder"},{label:"Risk",x:.8,y:.35,z:0,shape:"cone"},{label:"Outcome",x:1.55,y:-.1,z:0,shape:"box"}];
    if (theme.kind === "language") return [{label:"Root",x:-1.55,y:-.1,z:0,shape:"sphere"},{label:"Prefix",x:-.75,y:.5,z:0,shape:"torus"},{label:"Meaning",x:0,y:.85,z:0,shape:"torus"},{label:"Suffix",x:.8,y:.5,z:0,shape:"torus"},{label:"Express",x:1.55,y:-.1,z:0,shape:"sphere"}];
    return [{label:"Observe",x:-1.55,y:0,z:0,shape:"sphere"},{label:"Input",x:-.75,y:.5,z:0,shape:"cylinder"},{label:"Connect",x:0,y:.85,z:0,shape:"torus"},{label:"Output",x:.8,y:.5,z:0,shape:"cylinder"},{label:"Discover",x:1.55,y:0,z:0,shape:"sphere"}];
  },[theme.kind]);
  const color = new Color(theme.primary);
  return <group>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-1.25,0]} receiveShadow><circleGeometry args={[3.2,64]}/><meshStandardMaterial color="#203b37" roughness={.88}/></mesh>
    {theme.kind==="orbit"&&<group><mesh position={[0,0,0]}><sphereGeometry args={[.66,32,24]}/><meshStandardMaterial color={theme.accent} emissive={theme.accent} emissiveIntensity={.22}/></mesh><mesh rotation={[Math.PI/2,.15,0]}><torusGeometry args={[1.18,.025,10,72]}/><meshStandardMaterial color={theme.secondary}/></mesh><mesh position={[1.18,0,0]}><sphereGeometry args={[.2,24,18]}/><meshStandardMaterial color={theme.primary}/></mesh><mesh rotation={[Math.PI/2,-.35,.3]}><torusGeometry args={[1.72,.018,8,72]}/><meshStandardMaterial color={theme.accent}/></mesh><mesh position={[-1.45,.18,.2]}><sphereGeometry args={[.12,20,16]}/><meshStandardMaterial color={theme.secondary}/></mesh></group>}
    {theme.kind==="growth"&&<group><mesh position={[0,-.82,0]}><boxGeometry args={[3.6,.28,1.3]}/><meshStandardMaterial color="#75543b"/></mesh><mesh position={[0,-.05,0]}><cylinderGeometry args={[.09,.15,.95,12]}/><meshStandardMaterial color="#79a66a"/></mesh><mesh position={[-.35,.42,0]} rotation={[0,0,-.6]}><sphereGeometry args={[.36,20,16]}/><meshStandardMaterial color="#70a96d"/></mesh><mesh position={[.35,.48,0]} rotation={[0,0,.6]}><sphereGeometry args={[.38,20,16]}/><meshStandardMaterial color="#8fbd78"/></mesh><mesh position={[0,.95,0]}><sphereGeometry args={[.2,20,16]}/><meshStandardMaterial color={theme.accent}/></mesh></group>}
    {theme.kind==="geometry"&&<group><mesh position={[0,-.48,0]}><boxGeometry args={[3.4,.18,.7]}/><meshStandardMaterial color="#b68a62"/></mesh>{[-1.25,-.65,0,.65,1.25].map((x,i)=><mesh key={x} position={[x,-.02,0]} rotation={[0,0,i%2?.48:-.48]}><boxGeometry args={[.08,1.1,.09]}/><meshStandardMaterial color={theme.accent}/></mesh>)}</group>}
    {theme.kind==="circuit"&&<group><mesh position={[0,-.9,0]}><boxGeometry args={[3.7,.12,1.25]}/><meshStandardMaterial color="#234b46" metalness={.25}/></mesh>{[-1.2,-.4,.4,1.2].map((x)=><mesh key={x} position={[x,-.79,.1]}><boxGeometry args={[.42,.04,.06]}/><meshStandardMaterial color={theme.accent} metalness={.6}/></mesh>)}</group>}
    {theme.kind==="ecosystem"&&<group><mesh position={[0,-.96,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[2.2,48]}/><meshStandardMaterial color="#557b53"/></mesh><mesh position={[-.9,-.25,0]}><cylinderGeometry args={[.13,.2,1.15,10]}/><meshStandardMaterial color="#8b6544"/></mesh><mesh position={[-.9,.48,0]}><coneGeometry args={[.72,1.35,10]}/><meshStandardMaterial color="#70a36b"/></mesh><mesh position={[.9,-.72,.2]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.72,32]}/><meshStandardMaterial color="#4e9fb0" roughness={.25}/></mesh></group>}
    {theme.kind==="data"&&<group>{[-1.1,-.35,.4,1.15].map((x,i)=><mesh key={x} position={[x,-.48+i*.12,0]}><boxGeometry args={[.32,.7+i*.22,.32]}/><meshStandardMaterial color={i%2?theme.accent:theme.primary}/></mesh>)}</group>}
    {theme.kind==="city"&&<group>{[-1.2,-.4,.4,1.2].map((x,i)=><mesh key={x} position={[x,-.2+(i%2)*.22,0]}><boxGeometry args={[.48,1.15+(i%2)*.55,.48]}/><meshStandardMaterial color={i%2?theme.secondary:theme.primary}/></mesh>)}</group>}
    {theme.kind==="language"&&<group><mesh position={[-.28,-.55,0]} rotation={[0,0,-.12]}><boxGeometry args={[.9,.08,.8]}/><meshStandardMaterial color={theme.secondary}/></mesh><mesh position={[.28,-.55,0]} rotation={[0,0,.12]}><boxGeometry args={[.9,.08,.8]}/><meshStandardMaterial color={theme.accent}/></mesh><mesh position={[0,-.48,-.38]}><boxGeometry args={[.06,.45,.05]}/><meshStandardMaterial color="#765c46"/></mesh></group>}
    {objects.map((item,index)=><group key={item.label} position={[item.x,item.y,item.z]} scale={selected===item.label?1.16:1} onClick={()=>onSelect(item.label)} onPointerOver={()=>{document.body.style.cursor="pointer"}} onPointerOut={()=>{document.body.style.cursor="default"}}>
      {item.shape==="sphere"&&<mesh castShadow><sphereGeometry args={[.42,32,24]}/><meshStandardMaterial color={index===1?theme.accent:color} emissive={selected===item.label?theme.accent:"#000000"} emissiveIntensity={selected === item.label ? .22 : 0} roughness={.3} metalness={.18}/></mesh>}
      {item.shape==="box"&&<mesh castShadow rotation={[.18,index*.3,.12]}><boxGeometry args={[.72,.72,.72]}/><meshStandardMaterial color={index===1?theme.accent:color} emissive={selected===item.label?theme.accent:"#000000"} emissiveIntensity={selected === item.label ? .22 : 0} roughness={.35}/></mesh>}
      {item.shape==="cone"&&<mesh castShadow rotation={[.12,0,.1]}><coneGeometry args={[.46,.92,8]}/><meshStandardMaterial color={index===1?theme.accent:color} emissive={selected===item.label?theme.accent:"#000000"} emissiveIntensity={selected === item.label ? .22 : 0} roughness={.4}/></mesh>}
      {item.shape==="cylinder"&&<mesh castShadow><cylinderGeometry args={[.38,.48,.85,24]}/><meshStandardMaterial color={index===1?theme.accent:color} emissive={selected===item.label?theme.accent:"#000000"} emissiveIntensity={selected === item.label ? .22 : 0} roughness={.38}/></mesh>}
      {item.shape==="torus"&&<mesh castShadow rotation={[Math.PI/2,.2,0]}><torusGeometry args={[.42,.14,16,40]}/><meshStandardMaterial color={index===1?theme.accent:color} emissive={selected===item.label?theme.accent:"#000000"} emissiveIntensity={selected === item.label ? .22 : 0} roughness={.32}/></mesh>}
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
  const firstPart=theme.kind==="growth"?"Seed":theme.kind==="geometry"?"Foundation":theme.kind==="circuit"?"Power":theme.kind==="ecosystem"?"Soil":theme.kind==="data"?"Question":theme.kind==="city"?"Income":theme.kind==="language"?"Root":"Observe";
  const [selected,setSelected]=useState(firstPart);
  useEffect(()=>{setSelected(firstPart)},[lessonId,firstPart]);
  const description=ageBand==="explorers"?"Drag the model to look around. Tap an object to explore it.":"Rotate the model and select each part to examine how the ideas connect.";
  return <section className="topic-visual-story" aria-label={"Interactive 3D visual story for "+title}>
    <div className="topic-visual-heading"><div><span>EXPLORE THE IDEA</span><h2>{title}</h2><p>{description}</p></div><span className="topic-visual-subject">{tag}</span></div>
    <div className="topic-visual-stage">
      <div className="topic-visual-canvas" data-lenis-prevent><Canvas frameloop="demand" dpr={[1,1.25]} camera={{position:[5,4.3,6],fov:42}} gl={{antialias:false,alpha:false,powerPreference:"low-power"}}><color attach="background" args={["#182f2d"]}/><Suspense fallback={null}><Model theme={theme} selected={selected} onSelect={setSelected}/><OrbitControls makeDefault enableDamping dampingFactor={.1} minDistance={4.5} maxDistance={10} maxPolarAngle={Math.PI/2.05}/></Suspense></Canvas><span className="topic-visual-canvas-label">DRAG · ROTATE · SELECT</span></div>
      <div className="topic-visual-detail"><span>SELECTED DETAIL</span><strong>{selected}</strong><p>{selected==="Observe"?"Start by noticing the parts, patterns and changes in this topic.":selected==="Connect"?"Look for the relationship between the parts. Explain what changes when one part changes.":selected==="Discover"?"Use what you can see to make a prediction, then check it against evidence.":selected==="Root"?"A root or base carries a word’s central meaning. Recognising it can help you understand a family of related words.":selected==="Prefix"?"A prefix is added to the beginning of a base word and changes its meaning, as re- does in rebuild.":selected==="Suffix"?"A suffix is added to the end of a word. It can change meaning or grammatical role, as -ness does in kindness.":selected==="Foundation"?"A stable foundation spreads a structure’s load into the ground. Weak foundations can make the whole design unsafe.":selected==="Load"?"A load is the force or weight a structure must support. Engineers test how loads travel through beams and supports.":selected==="Switch"?"A switch opens or closes an electrical path. An open switch interrupts current; a closed switch completes the circuit.":selected==="Resistor"?"A resistor limits current in a circuit. Its value helps determine how much current flows for a given voltage.":selected==="Decomposer"?"Decomposers such as fungi and bacteria break down dead material and return nutrients to the environment.":selected==="Soil"?"Soil contains mineral particles, organic matter, air and water. Its structure affects plant roots and water movement.":selected==="Question"?"A clear investigation question identifies what you want to find out and what evidence you can collect.":selected==="Pattern"?"A pattern is a repeated relationship or trend in data. Check the scale, sample and possible exceptions before explaining it.":selected==="Income"?"Income is money received. A budget compares income with planned costs so decisions are based on what is available.":selected==="Risk"?"Risk is uncertainty about an outcome. Compare how likely an event is and how serious its effect could be.":selected==="Stem"?"A stem supports leaves and flowers and helps move water and dissolved substances through a plant.":selected==="Flower"?"Flowers contain structures involved in plant reproduction. Pollinators can transfer pollen between flowers.":selected==="Seed"?"A seed contains a young plant and stored food. With suitable water, oxygen and warmth, germination can begin.":selected==="Roots"?"Roots anchor many plants and absorb water and mineral nutrients. Root systems also influence how water moves through soil.":selected==="Leaves"?"Leaves capture light energy. In photosynthesis, plants use light, water and carbon dioxide to make sugars and release oxygen.":selected==="Structure"?"Inspect how the parts fit together. Explain which part carries the load and how the shape helps the structure remain stable.":selected==="Measure"?"Choose a suitable unit and instrument, measure carefully, repeat when possible and record the value with its unit.":selected==="Test"?"Change one feature at a time where possible, keep other conditions similar and compare results before drawing a conclusion.":selected==="Power"?"An energy source provides the input needed for a system to work. Trace where the energy begins and where it is transferred.":selected==="Path"?"A complete path allows parts of a system to interact. Identify where a break would interrupt the process and explain why.":selected==="Output"?"Observe the result and explain which input and process produced it. A useful explanation links evidence to a cause.":selected==="Input"?"An input is something a system receives, such as energy, information or material. Trace where it enters and how it is used.":selected==="Discover"?"Use observations to make a prediction, then compare the prediction with evidence. Change your explanation when the evidence requires it.":selected==="Producer"?"Producers such as green plants capture energy, usually from sunlight, and form the base of many food webs.":selected==="Consumer"?"Consumers obtain energy by eating plants or other organisms. Their feeding relationships connect populations in a food web.":selected==="Habitat"?"A habitat provides the conditions and resources organisms need. Changes to water, shelter or food can affect the whole community.":selected==="Collect"?"Collect information using a clear question and a fair, consistent method. Record only what is needed and avoid unnecessary personal information.":selected==="Compare"?"Organise results so similarities, differences and patterns can be checked. Look at the scale and sample before comparing groups.":selected==="Explain"?"A strong conclusion uses evidence, considers possible bias and states what the data cannot prove.":selected==="Budget"?"A budget compares money coming in with planned spending and saving. Keep needs, wants and unexpected costs in view.":selected==="Choice"?"Compare cost, benefit, risk and opportunity cost before making a financial decision. The cheapest option is not always the best value.":selected==="Outcome"?"Check the result against the plan. Revenue minus all relevant costs gives profit or loss; keep clear records to support the calculation.":selected==="Listen"?"Listen for sounds, stress and rhythm before repeating a new word or phrase. Notice how meaning can change with pronunciation.":selected==="Meaning"?"Use the surrounding sentence, word parts and reliable definitions to understand a word. Check whether the meaning fits the context.":"Practise expressing the idea clearly, then check whether your listener understands."}</p></div>
    </div>
    <aside className="topic-visual-inquiry" aria-label="Learning challenge">
      <span>{ageBand==="explorers"?"YOUR DISCOVERY":"INVESTIGATE FURTHER"}</span>
      <strong>{ageBand==="explorers"?"Can you spot a pattern?":"Make a prediction, then defend it with evidence."}</strong>
      <p>{ageBand==="explorers"
        ? `Choose ${selected.toLowerCase()} in the model. Describe what you notice, then tell someone one question you would like to investigate.`
        : `Use ${selected.toLowerCase()} as evidence. Predict what might change if one part of the system were different, explain why, and describe how you would test your prediction fairly.`}</p>
    </aside>
    {image&&<figure className="topic-visual-reference"><img src={image} alt={"Real-world visual reference for "+title} loading="lazy" onError={event=>{event.currentTarget.closest("figure")?.setAttribute("hidden","true")}}/><figcaption>Real-world reference · {title}</figcaption></figure>}
  </section>;
}
