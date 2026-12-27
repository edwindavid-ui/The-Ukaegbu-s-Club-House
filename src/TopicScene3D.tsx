import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Float, Html, ContactShadows } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import { Shape, BufferGeometry, Vector3 } from "three";
import type { Group, Mesh } from "three";
import nigeriaBoundary from "./data/nigeria-boundary.json";
import nigeriaEcologicalZones from "./data/nigeria-ecological-zones.json";

type NigeriaMapFeature = {
  type: "Feature";
  properties: { name: string; code: string };
  geometry: { type: "Polygon" | "MultiPolygon"; coordinates: any };
};

function nigeriaMapPoint(lon: number, lat: number, z = 0.23): [number, number, number] {
  const box = nigeriaBoundary.bboxWgs84;
  return [
    ((lon - box[0]) / (box[2] - box[0]) - 0.5) * 2.75,
    ((lat - box[1]) / (box[3] - box[1]) - 0.5) * 2.25,
    z,
  ];
}

function MapStroke({ coordinates, color, closed = false, width = 1, z = 0.23 }: {
  coordinates: ReadonlyArray<ReadonlyArray<number>>;
  color: string;
  closed?: boolean;
  width?: number;
  z?: number;
}) {
  const geometry = useMemo(() => {
    const points = closed ? coordinates.slice(0, -1) : coordinates;
    const result = new BufferGeometry();
    result.setFromPoints(points.map(([lon, lat]) => new Vector3(...nigeriaMapPoint(lon, lat, z))));
    return result;
  }, [coordinates, closed, z]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return closed
    ? <lineLoop geometry={geometry}><lineBasicMaterial color={color} linewidth={width} transparent opacity={0.96} /></lineLoop>
    : <line geometry={geometry}><lineBasicMaterial color={color} linewidth={width} transparent opacity={0.96} /></line>;
}

const nigeriaZoneColors: Record<string, string> = Object.fromEntries(
  nigeriaEcologicalZones.zones.flatMap(zone => zone.states.map(state => [state, zone.color]))
);

function NigeriaEcologicalZoneLegend() {
  return <details className="lh-nigeria-zone-details">
    <summary>Explore Nigeria’s ecological zones and LGA exceptions</summary>
    <p className="lh-nigeria-zone-intro">State outlines use the predominant agricultural zone. Local Government Areas can belong to a different zone; open each group to see the NAERLS exceptions.</p>
    <div className="lh-nigeria-zone-grid">
      {nigeriaEcologicalZones.zones.map(zone => (
        <section className="lh-nigeria-zone-card" key={zone.id}>
          <h4><span style={{ backgroundColor: zone.color }} aria-hidden="true" />{zone.name}</h4>
          <p>{zone.states.length ? zone.states.join(", ") : "Highland pockets in Bauchi, Adamawa, Plateau and Taraba."}</p>
          <details>
            <summary>Local exceptions</summary>
            <p>{zone.lgaExceptions}</p>
          </details>
        </section>
      ))}
    </div>
    <p className="lh-nigeria-zone-footnote">Humid Forest includes Lowland Rainforest, Freshwater Swamp Forest and Mangrove Forest/Coastal Vegetation. Mid Altitude is also known as the Jos Plateau. Source: NAERLS National Farmers’ Helpline, 2024.</p>
  </details>;
}

function NigeriaStateBoundaries() {
  const [features, setFeatures] = useState<NigeriaMapFeature[]>([]);
  useEffect(() => {
    let cancelled = false;
    fetch("/data/nigeria-states.geojson")
      .then(response => {
        if (!response.ok) throw new Error("Nigeria state boundary data unavailable");
        return response.json();
      })
      .then((data: { features?: NigeriaMapFeature[] }) => {
        if (!cancelled) setFeatures(Array.isArray(data.features) ? data.features : []);
      })
      .catch(() => {
        if (!cancelled) setFeatures([]);
      });
    return () => { cancelled = true; };
  }, []);
  return <group>
    {features.flatMap(feature => {
      const polygons = feature.geometry.type === "Polygon"
        ? [feature.geometry.coordinates]
        : feature.geometry.coordinates;
      return polygons.map((polygon: number[][][], index: number) => (
        <MapStroke key={feature.properties.code + "-" + index} coordinates={polygon[0]} color={nigeriaZoneColors[feature.properties.name] || "#f7ead0"} closed width={1.7} z={0.24} />
      ));
    })}
  </group>;
}

type Props = { lessonId: string; active: number; ageBand: "explorers" | "innovators" };

function WaterModel({ active, raining }: { active: number; raining:boolean }) {
  const cloud = useRef<Group>(null);
  useFrame(({ clock }) => { if (cloud.current) cloud.current.position.x = Math.sin(clock.elapsedTime * .22) * .32; });
  return <group>
    <mesh position={[0,-1.05,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[5.8,4.4,1,1]}/><meshStandardMaterial color="#167d9b" roughness={.3} metalness={.15}/></mesh>
    <mesh position={[0,-.93,0]}><boxGeometry args={[5.8,.12,4.4]}/><meshStandardMaterial color="#0d5772"/></mesh>
    <mesh position={[-1.8,.25,-.5]}><sphereGeometry args={[.48,32,24]}/><meshStandardMaterial color="#f6bd4a" emissive="#f6a623" emissiveIntensity={active===0?1.4:.3}/></mesh>
    <group ref={cloud} position={[.2,1.35,0]}>
      {[[-.5,0,0],[0,.18,0],[.48,0,0],[.1,-.08,.22]].map(([x,y,z],i)=><mesh key={i} position={[x,y,z]}><sphereGeometry args={[.38,24,18]}/><meshStandardMaterial color="#f4f7f7" roughness={.9}/></mesh>)}
    </group>
    {raining && Array.from({length:5},(_,i)=><mesh key={i} position={[-.65+i*.32,.55-(active===2?.12:0),.15]} rotation={[0,0,-.25]}><capsuleGeometry args={[.045,.2,5,10]}/><meshStandardMaterial color="#83d8f1" transparent opacity={active===2?.95:.45}/></mesh>)}
    <mesh position={[1.55,-.18,.1]}><coneGeometry args={[.36,.9,5]}/><meshStandardMaterial color="#78a66a"/></mesh>
    <mesh position={[1.55,.2,.12]}><sphereGeometry args={[.34,20,16]}/><meshStandardMaterial color="#6aab68"/></mesh>
    <mesh position={[1.55,-.58,.22]}><cylinderGeometry args={[.045,.055,.72,12]}/><meshStandardMaterial color="#79543b"/></mesh>
    <mesh position={[1.65,-.78,.2]}><boxGeometry args={[2.0,.42,1.2]}/><meshStandardMaterial color="#9a714d" roughness={1}/></mesh>
    <mesh position={[1.65,-1.03,.2]}><boxGeometry args={[2.0,.12,1.2]}/><meshStandardMaterial color="#287da7" roughness={.4}/></mesh>
    <mesh position={[.82,-.54,.27]} rotation={[0,0,-.12]}><boxGeometry args={[1.18,.045,.08]}/><meshStandardMaterial color="#70c9e5" emissive="#2d88a9" emissiveIntensity={.25}/></mesh>
    {[-.18,.02,.22].map((x,i)=><mesh key={i} position={[1.18+x,-.45-i*.08,.3]} rotation={[0,0,Math.PI]}><coneGeometry args={[.055,.16,8]}/><meshStandardMaterial color="#79cde8"/></mesh>)}
    <mesh position={[-2.15,-.25,.15]}><coneGeometry args={[.48,.78,6]}/><meshStandardMaterial color="#8e9d88"/></mesh>
    <mesh position={[-2.15,.12,.16]}><coneGeometry args={[.29,.24,6]}/><meshStandardMaterial color="#e7eee9"/></mesh>
    {[[-1.95,.65,.2],[-1.65,.9,.2],[-1.3,.7,.2],[1.8,.92,.2],[2.05,1.08,.2]].map(([x,y,z],i)=><mesh key={i} position={[x,y,z]}><sphereGeometry args={[.07,12,10]}/><meshStandardMaterial color="#b7e9f2" transparent opacity={.72}/></mesh>)}
    <Html position={[0,2.05,0]} center distanceFactor={8}><span className="lh-scene-label">EVAPORATION → CONDENSATION → PRECIPITATION</span></Html>
    <Html position={[1.8,.85,.3]} center distanceFactor={8}><span className="lh-scene-label">TRANSPIRATION</span></Html>
    <Html position={[1.55,-.42,.35]} center distanceFactor={8}><span className="lh-scene-label">INFILTRATION</span></Html>
    <Html position={[1.65,-.96,.35]} center distanceFactor={8}><span className="lh-scene-label">GROUNDWATER</span></Html>
    <Html position={[.55,-.66,.35]} center distanceFactor={8}><span className="lh-scene-label">RUNOFF</span></Html>
    <Html position={[-2.1,.52,.3]} center distanceFactor={8}><span className="lh-scene-label">SUBLIMATION</span></Html>
  </group>;
}

function PlantModel({ watered, sunlight }: { watered:boolean; sunlight:boolean }) {
  const growth = watered && sunlight ? 1 : watered || sunlight ? .78 : .55;
  const leafColor = watered && sunlight ? "#58b96c" : watered || sunlight ? "#a2ad59" : "#9a8050";
  return <group>
    <mesh position={[0,-1,0]}><cylinderGeometry args={[1.3,1.45,.35,48]}/><meshStandardMaterial color="#79563a"/></mesh>
    <mesh position={[0,-.77,0]}><cylinderGeometry args={[.22,.3,.3,24]}/><meshStandardMaterial color="#9d7548"/></mesh>
    <mesh position={[0,-.03,0]} scale={[1,growth,1]}><cylinderGeometry args={[.075,.11,1.7,16]}/><meshStandardMaterial color={leafColor}/></mesh>
    {[[-.45,.35,0,.7], [.48,.68,0,-.7],[-.4,1.05,0,.8],[.38,1.25,0,-.75]].map(([x,y,z,r],i)=><mesh key={i} position={[x,y*growth,z]} rotation={[0,0,r]} scale={[1,growth,1]}><sphereGeometry args={[.42,20,14,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color={leafColor} side={2}/></mesh>)}
    <mesh position={[0,1.15,.05]}><sphereGeometry args={[.2,24,18]}/><meshStandardMaterial color="#f0c64b" emissive={sunlight ? "#d9a52c" : "#000000"} emissiveIntensity={sunlight ? 0.65 : 0}/></mesh>
    <mesh position={[-.12,-1.22,.02]} rotation={[0,0,.18]}><cylinderGeometry args={[.035,.018,.72,12]}/><meshStandardMaterial color="#d7b47a"/></mesh>
    <mesh position={[.13,-1.23,.02]} rotation={[0,0,-.22]}><cylinderGeometry args={[.032,.016,.7,12]}/><meshStandardMaterial color="#d7b47a"/></mesh>
    <mesh position={[-.38,-1.2,.03]} rotation={[0,0,.52]}><cylinderGeometry args={[.022,.01,.48,10]}/><meshStandardMaterial color="#d7b47a"/></mesh>
    <mesh position={[.38,-1.2,.03]} rotation={[0,0,-.5]}><cylinderGeometry args={[.022,.01,.48,10]}/><meshStandardMaterial color="#d7b47a"/></mesh>
    {[[-.58,1.5,.06],[.62,1.62,.06],[-.2,1.82,.06],[.45,1.92,.06]].map(([x,y,z],i)=><mesh key={i} position={[x,y,z]}><sphereGeometry args={[.065,12,10]}/><meshStandardMaterial color={i%2?"#d9e5e4":"#c9d1d5"} transparent opacity={.86}/></mesh>)}
    <Html position={[0,2.18,.1]} center distanceFactor={8}><span className="lh-scene-label">LIGHT + WATER + CO₂ → SUGARS + O₂</span></Html>
    <Html position={[0,-1.55,.12]} center distanceFactor={8}><span className="lh-scene-label">ROOTS TAKE UP WATER + MINERALS</span></Html>
    <Html position={[0,-1.82,.12]} center distanceFactor={8}><span className="lh-scene-label">GERMINATION NEEDS WATER + OXYGEN + SUITABLE WARMTH</span></Html>
  </group>;
}

function OrbitingPlanet({radius,size,color,speed,name,selected,ring=false}:{radius:number;size:number;color:string;speed:number;name:string;selected:boolean;ring?:boolean}) {
  const orbit=useRef<Group>(null);
  useFrame(({clock})=>{if(orbit.current)orbit.current.rotation.y=clock.elapsedTime*speed});
  return <group ref={orbit}>
    <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[radius,.009,8,96]}/><meshBasicMaterial color="#91a6d9" transparent opacity={selected ? .72 : .24}/></mesh>
    <mesh position={[radius,0,0]}>
      <sphereGeometry args={[size,32,24]}/>
      <meshStandardMaterial color={color} roughness={.78} metalness={.04} emissive={selected?color:"#000000"} emissiveIntensity={selected ? .18 : 0}/>
    </mesh>
    {ring && <mesh position={[radius,0,0]} rotation={[Math.PI/2,.18,0]}><torusGeometry args={[size*1.48,size*.22,8,48]}/><meshStandardMaterial color="#d6c39c" roughness={.88} metalness={.02}/></mesh>}
    {selected && <Html position={[radius,size+.22,0]} center distanceFactor={9}><span className="lh-scene-label">{name}</span></Html>}
  </group>;
}
function SolarModel({ active }: { active:number }) {
  const planets=[
    {name:"MERCURY",radius:.72,size:.075,color:"#a7a39b",speed:.33},
    {name:"VENUS",radius:1.02,size:.12,color:"#d6b27b",speed:.195},
    {name:"EARTH",radius:1.34,size:.13,color:"#4c9ed8",speed:.13},
    {name:"MARS",radius:1.66,size:.1,color:"#d66e55",speed:.095},
    {name:"JUPITER",radius:2.12,size:.29,color:"#c69b75",speed:.065},
    {name:"SATURN",radius:2.58,size:.25,color:"#d9c49a",speed:.048,ring:true},
    {name:"URANUS",radius:3.02,size:.18,color:"#8ac6cf",speed:.039},
    {name:"NEPTUNE",radius:3.42,size:.18,color:"#4b70c9",speed:.032}
  ];
  return <group>
    <mesh><sphereGeometry args={[.43,48,36]}/><meshStandardMaterial color="#ffc54d" emissive="#ff9f22" emissiveIntensity={1.1}/></mesh>
    {planets.map((planet,index)=><OrbitingPlanet key={planet.name} {...planet} selected={active%planets.length===index}/>)}
    <Html position={[0,1.9,0]} center distanceFactor={8}><span className="lh-scene-label">8 PLANETS · SUN-CENTRED ORBITS</span></Html>
  </group>;
}
function CircuitModel({ active }: { active:number }) {
  const bulb=useRef<Mesh>(null);
  useFrame(({clock})=>{if(bulb.current){const on=active!==1;bulb.current.scale.setScalar(on?1+.035*Math.sin(clock.elapsedTime*3):.88)}});
  const open=active===1;
  return <group>
    <mesh position={[-1.35,-.72,0]}><boxGeometry args={[.72,.45,.5]}/><meshStandardMaterial color="#2876a9" metalness={.45}/></mesh>
    <mesh position={[-1.35,-.39,0]}><cylinderGeometry args={[.11,.11,.2,24]}/><meshStandardMaterial color="#c7d4dc" metalness={.8}/></mesh>
    <mesh ref={bulb} position={[1.25,.3,0]}><sphereGeometry args={[.36,32,24]}/><meshStandardMaterial color="#fff1ad" emissive="#ffcb54" emissiveIntensity={open?.05:1.8} transparent opacity={.95}/></mesh>
    <mesh position={[1.25,-.08,0]}><cylinderGeometry args={[.16,.2,.25,24]}/><meshStandardMaterial color="#aebbc2" metalness={.8}/></mesh>
    <mesh position={[0,-.9,0]}><torusGeometry args={[1.4,.035,10,80,Math.PI]}/><meshStandardMaterial color={open?"#7d8990":"#5bc9b2"} emissive={open?"#000":"#2b8b79"} emissiveIntensity={.7}/></mesh>
    <mesh position={[0,.1,0]} rotation={[0,0,Math.PI]}><torusGeometry args={[1.4,.035,10,80,Math.PI]}/><meshStandardMaterial color={open?"#7d8990":"#5bc9b2"} emissive={open?"#000":"#2b8b79"} emissiveIntensity={.7}/></mesh>
    <mesh position={[-.22,1.22,.04]}><cylinderGeometry args={[.075,.075,.12,16]}/><meshStandardMaterial color="#d7dfe3" metalness={.85}/></mesh>
    <mesh position={[.22,1.22,.04]}><cylinderGeometry args={[.075,.075,.12,16]}/><meshStandardMaterial color="#d7dfe3" metalness={.85}/></mesh>
    <mesh position={[0,open?1.52:1.25,.1]} rotation={[0,0,open ? 0.55 : 0]}><boxGeometry args={[0.48,.075,.08]}/><meshStandardMaterial color={open?"#d49a55":"#5bc9b2"} metalness={.5}/></mesh>
    {open&&<mesh position={[0,1.22,.08]}><sphereGeometry args={[.055,12,10]}/><meshStandardMaterial color="#d7dfe3" metalness={.85}/></mesh>}
    <Html position={[0,1.92,0]} center distanceFactor={8}><span className="lh-scene-label">{open?"OPEN SWITCH · VISIBLE CONTACT GAP":"CLOSED SWITCH · COMPLETE PATH"}</span></Html>
  </group>;
}
function ForceVector({end,color}:{end:[number,number,number];color:string}) {
 const dx=end[0],dy=end[1],length=Math.hypot(dx,dy);
 const rotation:[number,number,number]=[0,0,-Math.atan2(dx,dy)];
 return <group>
  <mesh position={[dx/2,dy/2,.24]} rotation={rotation}><cylinderGeometry args={[.025,.025,Math.max(.08,length-.12),8]}/><meshStandardMaterial color={color}/></mesh>
  <mesh position={[dx,dy,.24]} rotation={rotation}><coneGeometry args={[.075,.16,10]}/><meshStandardMaterial color={color}/></mesh>
 </group>;
}
function ForcesModel({active,highFriction}:{active:number;highFriction:boolean}) {
  const ball=useRef<Mesh>(null);
  const vectors=useRef<Group>(null);
  useFrame(({clock})=>{
    if(ball.current){
      const speed = highFriction ? 0.14 : 0.42;
      ball.current.position.x=-1.25+((clock.elapsedTime*speed)%(2.5));
      if(vectors.current)vectors.current.position.x=ball.current.position.x;
    }
  });
  return <group>
    <mesh position={[0,-.72,0]} rotation={[0,0,-.18]}><boxGeometry args={[3.7,.18,1.5]}/><meshStandardMaterial color={highFriction?"#987b65":"#d3a36e"}/></mesh>
    <mesh ref={ball} position={[-1.25,-.1,0]}><sphereGeometry args={[.32,32,24]}/><meshStandardMaterial color={highFriction?"#e5a34a":active===2?"#f28a42":"#4b9ed8"} metalness={.35} roughness={.28}/></mesh>
    <group ref={vectors} position={[-1.25,-.1,0]}>
      <ForceVector end={[0,-.82,0]} color="#d66a68"/>
      <ForceVector end={[-.46,.66,0]} color="#4b9ed8"/>
      <ForceVector end={[-.72,.13,0]} color="#e2b45b"/>
      <Html position={[.22,-.7,.3]} center distanceFactor={8}><span className="lh-scene-label">WEIGHT</span></Html>
      <Html position={[-.62,.76,.3]} center distanceFactor={8}><span className="lh-scene-label">NORMAL</span></Html>
      <Html position={[-.9,.28,.3]} center distanceFactor={8}><span className="lh-scene-label">FRICTION</span></Html>
    </group>
    <mesh position={[1.45,-.42,0]}><boxGeometry args={[.45,.55,1.5]}/><meshStandardMaterial color="#7d9a77"/></mesh>
    <Html position={[0,1.45,0]} center distanceFactor={8}><span className="lh-scene-label">{highFriction?"HIGHER FRICTION · QUALITATIVE":"LOWER FRICTION · QUALITATIVE"}</span></Html>
  </group>;
}

function EnergyArrow({from,to,active}:{from:[number,number,number];to:[number,number,number];active:boolean}) {
 const dx=to[0]-from[0],dy=to[1]-from[1],dz=to[2]-from[2];
 const length=Math.sqrt(dx*dx+dy*dy+dz*dz);
 const rotation:[number,number,number]=[0,0,-Math.atan2(dx,dy)];
 return <group>
  <mesh position={[(from[0]+to[0])/2,(from[1]+to[1])/2,(from[2]+to[2])/2]} rotation={rotation}>
   <cylinderGeometry args={[.025,.025,Math.max(.1,length-.18),8]}/>
   <meshStandardMaterial color={active?"#e7bd63":"#91a99a"} emissive={active?"#a77b35":"#000"} emissiveIntensity={active?.35:0}/>
  </mesh>
  <mesh position={[to[0],to[1],to[2]]} rotation={rotation}>
   <coneGeometry args={[.085,.2,12]}/>
   <meshStandardMaterial color={active?"#e7bd63":"#91a99a"}/>
  </mesh>
 </group>;
}
function FoodWebModel({active}:{active:number}) {
 const grass:[number,number,number]=[-2.15,-.65,0];
 const grasshopper:[number,number,number]=[-1.25,.65,0];
 const rabbit:[number,number,number]=[-1.15,-.65,.25];
 const mouse:[number,number,number]=[-.35,1.35,-.1];
 const frog:[number,number,number]=[.05,.05,0];
 const bird:[number,number,number]=[.95,1.05,.05];
 const snake:[number,number,number]=[1.15,-.55,0];
 const hawk:[number,number,number]=[2.05,.35,0];
 const detritus:[number,number,number]=[-.2,-1.45,.2];
 const fungi:[number,number,number]=[1.0,-1.4,.2];
 const flows=[
  {from:grass,to:grasshopper,stages:[0,1]},
  {from:grass,to:rabbit,stages:[0,2]},
  {from:grass,to:mouse,stages:[0,3]},
  {from:grasshopper,to:frog,stages:[1,4]},
  {from:grasshopper,to:bird,stages:[1,5]},
  {from:mouse,to:snake,stages:[3,6]},
  {from:frog,to:snake,stages:[4,6]},
  {from:rabbit,to:hawk,stages:[2,7]},
  {from:bird,to:hawk,stages:[5,7]},
  {from:snake,to:hawk,stages:[6,7]},
  {from:grass,to:detritus,stages:[0,8]},
  {from:grasshopper,to:detritus,stages:[1,8]},
  {from:rabbit,to:detritus,stages:[2,8]},
  {from:mouse,to:detritus,stages:[3,8]},
  {from:frog,to:detritus,stages:[4,8]},
  {from:bird,to:detritus,stages:[5,8]},
  {from:snake,to:detritus,stages:[6,8]},
  {from:hawk,to:detritus,stages:[7,8]},
  {from:detritus,to:fungi,stages:[8,9]}
 ];
 const nodes=[
  {point:grass,label:"GRASS · PRODUCER",color:"#639b54"},
  {point:grasshopper,label:"GRASSHOPPER · HERBIVORE",color:"#d6a64b"},
  {point:rabbit,label:"RABBIT · HERBIVORE",color:"#c4aa8d"},
  {point:mouse,label:"MOUSE · OMNIVORE",color:"#9b8d7c"},
  {point:frog,label:"FROG · CONSUMER",color:"#65a76a"},
  {point:bird,label:"SMALL BIRD · CONSUMER",color:"#7397a8"},
  {point:snake,label:"SNAKE · PREDATOR",color:"#8a9b50"},
  {point:hawk,label:"HAWK · PREDATOR",color:"#a8754c"},
  {point:detritus,label:"DEAD MATTER + WASTE",color:"#9a7857"},
  {point:fungi,label:"FUNGI · DECOMPOSER",color:"#c66e57"}
 ];
 return <group>
  {flows.map((flow,i)=><EnergyArrow key={i} from={flow.from} to={flow.to} active={flow.stages.includes(active)}/>)}
  {nodes.map((node,i)=><group key={i} position={node.point}>
   <mesh scale={i===0?[.85,1.15,.65]:i===8?[.85,.32,.65]:[.72,.72,.62]}>
    <sphereGeometry args={[.25,20,16]}/>
    <meshStandardMaterial color={node.color} roughness={.72}/>
   </mesh>
   {i===0&&[-.2,-.08,.08,.2].map((x,j)=><mesh key={j} position={[x,.28,.02]} rotation={[0,0,(j-1.5)*.28]}><boxGeometry args={[.07,.48,.04]}/><meshStandardMaterial color={j%2?"#79b85d":"#4f9655"}/></mesh>)}
   {(i===1||i===2||i===3||i===4||i===5||i===6||i===7)&&<mesh position={[.16,.08,.19]}><sphereGeometry args={[.045,10,8]}/><meshStandardMaterial color="#202b25"/></mesh>}
   <Html position={[0,-.48,.22]} center distanceFactor={7}><span className="lh-scene-label">{node.label}</span></Html>
  </group>)}
  <Html position={[0,2.05,0]} center distanceFactor={8}><span className="lh-scene-label">CONNECTED FOOD WEB · ARROWS POINT FROM FOOD TO CONSUMER</span></Html>
  <Html position={[0,-2.05,.2]} center distanceFactor={8}><span className="lh-scene-label">DETRITUS → DECOMPOSERS · NUTRIENTS RETURN TO THE ECOSYSTEM</span></Html>
 </group>;
}
function MaterialParticle({state,index,active}:{state:number;index:number;active:number}) {
 const particle=useRef<Mesh>(null);
 const cols=state===0?2:state===1?3:4;
 const count=state===0?4:state===1?9:13;
 const rows=Math.ceil(count/cols);
 const base:[number,number,number]=[(index%cols-(cols-1)/2)*.27,(Math.floor(index/cols)-(rows-1)/2)*.27,0];
 useFrame(({clock})=>{
  if(!particle.current)return;
  const t=clock.elapsedTime;
  if(state===1){
   particle.current.position.x=base[0]+Math.sin(t*1.1+index*1.7)*.035;
   particle.current.position.y=base[1]+Math.cos(t*.9+index)*.025;
  }else if(state===2){
   particle.current.position.x=base[0]+Math.sin(t*.65+index*2.1)*.14;
   particle.current.position.y=base[1]+Math.cos(t*.8+index*1.4)*.16;
   particle.current.position.z=Math.sin(t*.7+index)*.08;
  }else{
   particle.current.position.set(...base);
  }
 });
 return <mesh ref={particle} position={base}>
  <sphereGeometry args={[.09,16,12]}/>
  <meshStandardMaterial color={active===state?"#f1bd55":"#5b9fa4"} roughness={.35}/>
 </mesh>;
}
function MaterialsModel({active}:{active:number}) {
 const states=[0,1,2];
 return <group>{states.map((state)=>{
  const x=(state-1)*1.55;
  const count=state===0?4:state===1?9:13;
  return <group key={state} position={[x,0,0]}>
   {Array.from({length:count},(_,i)=><MaterialParticle key={i} state={state} index={i} active={active}/>)}
   <Html position={[0,-1,0]} center distanceFactor={8}><span className="lh-scene-label">{["SOLID · FIXED SHAPE","LIQUID · FLOWS","GAS · SPREADS OUT"][state]}</span></Html>
  </group>;
 })}</group>;
}
function GeometryModel({active}:{active:number}) {
  const solids=[
    {name:"CUBE",color:"#e7bd63",shape:"cube"},
    {name:"SPHERE",color:"#5b9fa4",shape:"sphere"},
    {name:"CONE",color:"#d98b69",shape:"cone"},
    {name:"CYLINDER",color:"#8e86b8",shape:"cylinder"}
  ] as const;
  return <group>{solids.map((solid,i)=>{
    const x=(i-1.5)*1.12;
    const selected=active%solids.length===i;
    return <group key={solid.name} position={[x,0,0]} scale={selected?1.12:.88}>
      {solid.shape==="cube"&&<mesh><boxGeometry args={[.62,.62,.62]}/><meshStandardMaterial color={solid.color} roughness={.35}/></mesh>}
      {solid.shape==="sphere"&&<mesh><sphereGeometry args={[.36,32,24]}/><meshStandardMaterial color={solid.color} roughness={.35}/></mesh>}
      {solid.shape==="cone"&&<mesh><coneGeometry args={[.38,.76,32]}/><meshStandardMaterial color={solid.color} roughness={.35}/></mesh>}
      {solid.shape==="cylinder"&&<mesh><cylinderGeometry args={[.32,.32,.72,32]}/><meshStandardMaterial color={solid.color} roughness={.35}/></mesh>}
      <Html position={[0,-.72,0]} center distanceFactor={8}><span className="lh-scene-label">{solid.name}</span></Html>
    </group>;
  })}<Html position={[0,1.25,0]} center distanceFactor={8}><span className="lh-scene-label">3D SOLIDS · FACES · EDGES · VERTICES</span></Html></group>;
}
function MeasurementModel({active}:{active:number}) {
  const centimetres=active===0?4:active===1?6:8;
  return <group>
    <mesh position={[0,-.22,0]}><boxGeometry args={[4.5,.18,.42]}/><meshStandardMaterial color="#d9bd78" roughness={.6}/></mesh>
    {Array.from({length:19},(_,i)=><mesh key={i} position={[-2.12+i*.235,-.105,.22]}><boxGeometry args={[.025,i%2===0?.2:.11,.025]}/><meshStandardMaterial color="#354b46"/></mesh>)}
    <mesh position={[-2.12+((centimetres/10)*4.23)/2,.03,.03]}><boxGeometry args={[(centimetres/10)*4.23,.07,.12]}/><meshStandardMaterial color="#5b9fa4" transparent opacity={.72}/></mesh>
    <Html position={[0,1,0]} center distanceFactor={8}><span className="lh-scene-label">MEASURE THE LENGTH · CENTIMETRES</span></Html>
    <Html position={[-1.2,-.72,.1]} center distanceFactor={8}><span className="lh-scene-label">0</span></Html>
    <Html position={[.8,-.72,.1]} center distanceFactor={8}><span className="lh-scene-label">{centimetres} cm</span></Html>
  </group>;
}
function FractionModel({active}:{active:number}) {
 const pieces=active===0?2:active===1?4:8;
 return <group>
  {Array.from({length:pieces},(_,i)=><mesh key={i} rotation={[0,0,0]} position={[0,.02,0]}><cylinderGeometry args={[1.05,1.05,.22,32,1,false,(i/pieces)*Math.PI*2,Math.PI*2/pieces]}/><meshStandardMaterial color={i<pieces/2?"#4c9e91":"#d9e3dd"} roughness={.45} metalness={.05}/></mesh>)}
  <mesh position={[0,-.16,0]}><cylinderGeometry args={[.12,.12,.08,24]}/><meshStandardMaterial color="#273d3a"/></mesh>
  <Html position={[0,1.35,0]} center distanceFactor={8}><span className="lh-scene-label">{pieces/2}/{pieces} = 1/2 · EQUAL PARTS</span></Html>
 </group>;
}
function MoneyModel({active}:{active:number}) {
 return <group>
  {Array.from({length:5},(_,i)=><group key={i} position={[(i-2)*.62,-.2+(i%2)*.1,0]} rotation={[0,0,(i-2)*.07]}><mesh><cylinderGeometry args={[.27,.27,.075,48]}/><meshStandardMaterial color={i===active?"#f5cf6b":"#b6a16b"} metalness={.8} roughness={.25}/></mesh><mesh position={[0,.045,0]}><torusGeometry args={[.19,.012,8,48]}/><meshStandardMaterial color="#f8e5a4" metalness={.75}/></mesh></group>)}
  <Html position={[0,1.1,0]} center distanceFactor={8}><span className="lh-scene-label">PLAN · SPEND · SAVE</span></Html>
 </group>;
}
function CodingModel({active}:{active:number}) {
 const labels=["START","INPUT","PROCESS","OUTPUT"];
 return <group>{labels.map((label,i)=><group key={label} position={[(i-1.5)*1.15,Math.sin(i*.8)*.22,0]}>
  <mesh><boxGeometry args={[.86,.48,.18]}/><meshStandardMaterial color={active===i?"#e6bd63":"#528f91"} emissive={active===i?"#b58a37":"#000"} emissiveIntensity={.35}/></mesh>
  <Html position={[0,0,.15]} center distanceFactor={7}><span className="lh-scene-label">{label}</span></Html>
 </group>)}
 {labels.slice(0,3).map((_,i)=><mesh key={i} position={[(i-1)*1.15+.57,Math.sin((i+.5)*.8)*.22,0]} rotation={[0,0,-Math.PI/2]}><coneGeometry args={[.08,.18,12]}/><meshStandardMaterial color="#e6bd63"/></mesh>)}
 </group>;
}
function GeographyModel({active}:{active:number}) {
 const shape=useMemo(()=>{
  const boundary=new Shape();
  const points=nigeriaBoundary.coordinates;
  points.forEach(([x,y],i)=>{
   const px=(x-.5)*2.75, py=(y-.5)*2.25;
   if(i===0) boundary.moveTo(px,py); else boundary.lineTo(px,py);
  });
  boundary.closePath();
  return boundary;
 },[]);
 const places=[
  {name:"KANO",lon:8.52,lat:12.0,index:0},
  {name:"ABUJA",lon:7.49,lat:9.06,index:1},
  {name:"LAGOS",lon:3.39,lat:6.52,index:2},
  {name:"LOKOJA · CONFLUENCE",lon:6.74,lat:7.80,index:3},
  {name:"YOLA",lon:12.46,lat:9.20,index:4},
  {name:"MAKURDI",lon:8.54,lat:7.73,index:5}
 ];
 const rivers=[
  {name:"NIGER",coordinates:[[4.45,13.0],[4.45,11.65],[4.75,10.6],[5.15,9.75],[5.65,8.9],[6.74,7.8],[6.55,6.55],[6.2,5.35]]},
  {name:"BENUE",coordinates:[[13.45,9.25],[12.35,9.2],[11.2,8.95],[10.0,8.55],[8.54,7.73],[7.6,7.7],[6.74,7.8]]},
  {name:"KADUNA",coordinates:[[7.45,10.65],[7.05,10.15],[6.65,9.8],[6.1,9.35],[5.8,9.05]]},
  {name:"GONGOLA",coordinates:[[12.05,10.8],[11.6,10.1],[10.9,9.55],[10.0,9.1],[9.25,8.8]]},
  {name:"CROSS",coordinates:[[8.95,6.9],[8.7,6.2],[8.55,5.55],[8.45,4.9]]},
  {name:"SOKOTO–RIMA",coordinates:[[5.15,13.0],[5.05,12.3],[4.85,11.65],[4.55,10.95]]},
  {name:"HADEJIA–YOBE",coordinates:[[9.95,12.1],[10.85,12.05],[11.8,12.15],[12.75,12.25]]}
 ];
 return <group>
  <mesh position={[0,-.08,-.18]}><boxGeometry args={[3.12,2.62,.12]}/><meshStandardMaterial color="#d8c9a6" roughness={.95}/></mesh>
  <mesh position={[0,0,0]}><extrudeGeometry args={[shape,{depth:.12,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.035,bevelThickness:.025}]}/><meshStandardMaterial color="#6f9d76" roughness={.88}/></mesh>
  <NigeriaStateBoundaries />
  {rivers.map((river,index)=><MapStroke key={river.name} coordinates={river.coordinates} color={index<2?"#4b9bc4":"#7db4cb"} width={index<2?2.4:1.5} z={.28}/>)}
  {places.map(place=>{
   const p=nigeriaMapPoint(place.lon,place.lat,.31);
   return <group key={place.name} position={p}>
    <mesh><sphereGeometry args={[place.index===3?.075:.045,16,12]}/><meshStandardMaterial color={active===place.index?"#e7a84f":"#2c6685"} emissive={active===place.index?"#d18a35":"#000"} emissiveIntensity={.35}/></mesh>
    <Html position={[.1,.12,.08]} center distanceFactor={7}><span className="lh-scene-label">{place.name}</span></Html>
   </group>;
  })}
  <Html position={[0,1.48,.31]} center distanceFactor={8}><span className="lh-scene-label">NIGERIA · 36 STATES + FCT</span></Html>
  <Html position={[0,-1.55,.31]} center distanceFactor={8}><span className="lh-scene-label">NIGER + BENUE CONFLUENCE NEAR LOKOJA</span></Html>
  <Html position={[-1.05,-1.18,.31]} center distanceFactor={9}><span className="lh-scene-label">KADUNA · GONGOLA · CROSS</span></Html>
  <Html position={[1.05,-1.18,.31]} center distanceFactor={9}><span className="lh-scene-label">SOKOTO–RIMA · HADEJIA–YOBE</span></Html>
 </group>;
}
function HistoryModel({active}:{active:number}) {
 return <group>{[0,1,2,3].map((i)=><group key={i} position={[(i-1.5)*1.15,0,0]}>
  <mesh position={[0,.15,0]}><cylinderGeometry args={[.34,.34,.1,32]}/><meshStandardMaterial color={active===i?"#e7bd68":"#6f8f87"} metalness={.25}/></mesh>
  <mesh position={[0,.55,0]}><sphereGeometry args={[.16,24,16]}/><meshStandardMaterial color="#e9e4d3"/></mesh>
  <mesh position={[0,-.38,0]}><boxGeometry args={[.68,.2,.12]}/><meshStandardMaterial color="#273c39"/></mesh>
 </group>)}
 <Html position={[0,1.25,0]} center distanceFactor={8}><span className="lh-scene-label">PAST → EVIDENCE → INTERPRETATION</span></Html>
 </group>;
}
function HeartModel({active}:{active:number}) {
 const pulse=useRef<Group>(null);
 useFrame(({clock})=>{if(pulse.current){const beat=1+Math.max(0,Math.sin(clock.elapsedTime*5))*.025;pulse.current.scale.setScalar(beat)}});
 const chambers=[
  {name:"RIGHT ATRIUM",position:[-.38,.42,.12] as [number,number,number],color:"#4d91c8"},
  {name:"LEFT ATRIUM",position:[.38,.42,.12] as [number,number,number],color:"#d86a68"},
  {name:"RIGHT VENTRICLE",position:[-.38,-.38,.12] as [number,number,number],color:"#397eb7"},
  {name:"LEFT VENTRICLE",position:[.38,-.38,.12] as [number,number,number],color:"#bd4f55"},
 ];
 return <group ref={pulse}>
  {chambers.map((chamber,i)=><group key={chamber.name} position={chamber.position}>
    <mesh scale={[.82,1.05,.58]}><sphereGeometry args={[.39,28,20]}/><meshStandardMaterial color={chamber.color} roughness={.42} emissive={active===i?chamber.color:"#000000"} emissiveIntensity={active===i?.18:0}/></mesh>
    <Html position={[0,0,.48]} center distanceFactor={7}><span className="lh-scene-label">{chamber.name}</span></Html>
  </group>)}
  <mesh position={[0,0,.1]}><boxGeometry args={[.075,1.35,.12]}/><meshStandardMaterial color="#f0d7c7"/></mesh>
  <mesh position={[-.38,1.02,0]}><cylinderGeometry args={[.12,.15,.72,20]}/><meshStandardMaterial color="#4d91c8"/></mesh>
  <mesh position={[.38,1.02,0]}><cylinderGeometry args={[.12,.15,.72,20]}/><meshStandardMaterial color="#d86a68"/></mesh>
  <mesh position={[-.38,-.96,0]} rotation={[0,0,Math.PI]}><cylinderGeometry args={[.11,.14,.52,20]}/><meshStandardMaterial color="#397eb7"/></mesh>
  <mesh position={[.38,-.96,0]} rotation={[0,0,Math.PI]}><cylinderGeometry args={[.11,.14,.52,20]}/><meshStandardMaterial color="#bd4f55"/></mesh>
  <mesh position={[-.38,1.45,.02]}><cylinderGeometry args={[.13,.16,.5,20]}/><meshStandardMaterial color="#397eb7"/></mesh>
  <mesh position={[-.38,-1.35,.02]} rotation={[0,0,Math.PI]}><cylinderGeometry args={[.12,.15,.45,20]}/><meshStandardMaterial color="#397eb7"/></mesh>
  <mesh position={[-.82,.12,.02]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.1,.12,.75,20]}/><meshStandardMaterial color="#4d91c8"/></mesh>
  <mesh position={[.82,.42,.02]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.09,.12,.75,20]}/><meshStandardMaterial color="#d86a68"/></mesh>
  <mesh position={[.38,1.43,.02]}><cylinderGeometry args={[.14,.18,.5,20]}/><meshStandardMaterial color="#bd4f55"/></mesh>
  <mesh position={[.63,1.68,.02]} rotation={[0,0,Math.PI/2]}><torusGeometry args={[.27,.1,12,32,Math.PI]}/><meshStandardMaterial color="#bd4f55"/></mesh>
  {[-.38,.38].map((x,i)=><group key={x}>
    <mesh position={[x,0,.52]}><torusGeometry args={[.14,.035,10,24]}/><meshStandardMaterial color="#f5e8d4" metalness={.15}/></mesh>
    <mesh position={[x,-.08,.48]}><sphereGeometry args={[.045,12,10]}/><meshStandardMaterial color="#f6dfbd"/></mesh>
  </group>)}
  {[-.38,.38].map((x,i)=><mesh key={"semilunar-"+x} position={[x,.88,.5]}><torusGeometry args={[.105,.026,8,20]}/><meshStandardMaterial color="#f5e8d4" metalness={.15}/></mesh>)}
  <Html position={[0,2.02,.1]} center distanceFactor={8}><span className="lh-scene-label">AORTA · VENA CAVAE · PULMONARY VESSELS</span></Html>
  <Html position={[0,-1.82,.1]} center distanceFactor={8}><span className="lh-scene-label">FOUR ONE-WAY VALVES PREVENT BACKFLOW</span></Html>
 </group>;
}

function WaveModel({active}:{active:number}) {
 return <group>{Array.from({length:36},(_,i)=>{const x=(i-17.5)*.13;const y=Math.sin(i*.42+active*.55)*(.45+active*.08);return <mesh key={i} position={[x,y,0]}><sphereGeometry args={[.045,12,10]}/><meshStandardMaterial color={active===0?"#e8bd63":"#5b9fa4"}/></mesh>})}
 <Html position={[0,1.1,0]} center distanceFactor={8}><span className="lh-scene-label">PATTERN · PITCH · RHYTHM</span></Html></group>;
}
function ArtModel({active}:{active:number}) {
 return <group>{[[0,0,0],[-.65,.4,.1],[.65,.4,.1],[-.65,-.4,.1],[.65,-.4,.1]].map(([x,y,z],i)=><mesh key={i} position={[x,y,z]} rotation={[0,0,i*.23]}><boxGeometry args={[.68,.68,.12]}/><meshStandardMaterial color={["#e78a67","#e9c75e","#78aaa0","#7897c5","#b38ebd"][i]} emissive={active===i?"#ffffff":"#000"} emissiveIntensity={active===i?.22:0}/></mesh>)}
 <Html position={[0,1.2,0]} center distanceFactor={8}><span className="lh-scene-label">COLOUR · SHAPE · COMPOSITION</span></Html></group>;
}

function ReadingModel({active}:{active:number}) {
  return <group rotation={[0,0,-.08]}>
    <mesh position={[-.52,0,0]} rotation={[0,0,.08]}><boxGeometry args={[1.15,1.65,.12]}/><meshStandardMaterial color={active===0?"#e7c778":"#f0e7d1"}/></mesh>
    <mesh position={[.52,0,0]} rotation={[0,0,-.08]}><boxGeometry args={[1.15,1.65,.12]}/><meshStandardMaterial color={active===1?"#e7c778":"#f0e7d1"}/></mesh>
    {Array.from({length:5},(_,i)=><group key={i}><mesh position={[-.52,.48-i*.22,.075]}><boxGeometry args={[.72,.025,.012]}/><meshBasicMaterial color="#58746c"/></mesh><mesh position={[.52,.48-i*.22,.075]}><boxGeometry args={[.72,.025,.012]}/><meshBasicMaterial color="#58746c"/></mesh></group>)}
    <mesh position={[0,0,-.1]}><boxGeometry args={[.12,1.72,.16]}/><meshStandardMaterial color="#a47b4b"/></mesh>
    <Html position={[0,1.25,.1]} center distanceFactor={8}><span className="lh-scene-label">LETTERS · WORDS · MEANING</span></Html>
  </group>;
}
function MultiplicationModel({active}:{active:number}) {
  const rows=active===0?2:active===1?3:4;
  const cols=4;
  return <group>{Array.from({length:rows*cols},(_,i)=><mesh key={i} position={[(i%cols-(cols-1)/2)*.48,(Math.floor(i/cols)-(rows-1)/2)*.48,0]}><boxGeometry args={[.36,.36,.16]}/><meshStandardMaterial color={i<cols?"#e7bd63":"#5b9fa4"} roughness={.38}/></mesh>)}
    <Html position={[0,1.35,0]} center distanceFactor={8}><span className="lh-scene-label">{rows} ROWS × {cols} COLUMNS = {rows*cols}</span></Html>
  </group>;
}

function DataModel({active}:{active:number}) {
  const heights=[1.15,1.75,active===0?1.35:2.25,active===0?1.65:2.75];
  return <group>
    <mesh position={[0,-.92,0]}><boxGeometry args={[4.4,.07,.12]}/><meshStandardMaterial color="#d8e2dc"/></mesh>
    {heights.map((height,i)=><group key={i} position={[(i-1.5)*.92,-.9,0]}>
      <mesh position={[0,height/2,0]}><boxGeometry args={[.48,height,.42]}/><meshStandardMaterial color={i===active%4?"#e7bd63":"#438e91"} roughness={.35}/></mesh>
      <Html position={[0,-.28,.28]} center distanceFactor={8}><span className="lh-scene-label">{["A","B","C","D"][i]}</span></Html>
      <Html position={[0,height+.18,.28]} center distanceFactor={8}><span className="lh-scene-label">{Math.round(height*10)}</span></Html>
    </group>)}
    <Html position={[0,2.25,0]} center distanceFactor={8}><span className="lh-scene-label">COMPARE · MEASURE · FIND THE PATTERN</span></Html>
  </group>;
}
function SystemsModel({active}:{active:number}) {
  const nodes=[[-1.25,.55,0],[1.25,.55,0],[0,-.72,0],[0,1.35,-.15]];
  return <group>
    {nodes.map(([x,y,z],i)=><mesh key={"link-"+i} position={[x/2,y/2+.18,z-.04]} rotation={[0,0,Math.atan2(y-.35,x)]}><boxGeometry args={[Math.hypot(x,y-.35),.045,.045]}/><meshStandardMaterial color="#8da9a1"/></mesh>)}
    <mesh position={[0,.25,.1]}><icosahedronGeometry args={[.48,1]}/><meshStandardMaterial color="#e7bd63" metalness={.12} roughness={.3}/></mesh>
    {nodes.map(([x,y,z],i)=><group key={"node-"+i} position={[x,y,z]}>
      <mesh><sphereGeometry args={[.29,24,18]}/><meshStandardMaterial color={i===active%4?"#e7bd63":"#438e91"} roughness={.32}/></mesh>
      <Html position={[0,-.48,.08]} center distanceFactor={8}><span className="lh-scene-label">{["INPUT","OUTPUT","FEEDBACK","CONTROL"][i]}</span></Html>
    </group>)}
    <Html position={[0,2,0]} center distanceFactor={8}><span className="lh-scene-label">CONNECTED PARTS · ONE SYSTEM</span></Html>
  </group>;
}
function CityModel({active}:{active:number}) {
  const buildings=[[-1.25,.42,-.55],[0,.72,-.55],[1.2,.52,-.55],[-1.15,.32,.72],[.05,.48,.72],[1.25,.85,.72]];
  return <group>
    <mesh position={[0,-.78,0]}><boxGeometry args={[4.8,.16,3.8]}/><meshStandardMaterial color="#8a9b87"/></mesh>
    <mesh position={[0,-.68,0]}><boxGeometry args={[.42,.035,3.8]}/><meshStandardMaterial color="#303d45"/></mesh>
    <mesh position={[0,-.67,0]}><boxGeometry args={[4.8,.035,.34]}/><meshStandardMaterial color="#303d45"/></mesh>
    {buildings.map(([x,h,z],i)=><group key={i} position={[x,-.68,z]}>
      <mesh position={[0,h/2,0]}><boxGeometry args={[.62,h,.62]}/><meshStandardMaterial color={i===active%buildings.length?"#e7bd63":"#668b9a"} roughness={.48}/></mesh>
      <mesh position={[0,h+.035,0]}><boxGeometry args={[.66,.07,.66]}/><meshStandardMaterial color="#d8e2dc"/></mesh>
      <Html position={[0,h+.18,.34]} center distanceFactor={9}><span className="lh-scene-label">{["SCHOOL","HOMES","CLINIC","PARK","MARKET","LIBRARY"][i]}</span></Html>
    </group>)}
    <mesh position={[-1.65,-.42,1.25]}><cylinderGeometry args={[.18,.22,.62,12]}/><meshStandardMaterial color="#438e65"/></mesh>
    <mesh position={[-1.65,-.04,1.25]}><sphereGeometry args={[.42,18,14]}/><meshStandardMaterial color="#4f9467"/></mesh>
    <Html position={[0,1.9,0]} center distanceFactor={8}><span className="lh-scene-label">A CITY BUILT AROUND PEOPLE</span></Html>
  </group>;
}


function ClimateModel({active}:{active:number}) {
  const waterline = active===0 ? -.72 : active===1 ? -.38 : active===2 ? -.08 : -.48;
  return <group>
    <mesh position={[0,-.88,0]}><boxGeometry args={[5,.16,3.5]}/><meshStandardMaterial color="#789b83"/></mesh>
    <mesh position={[0,waterline,-.15]}><boxGeometry args={[4.8,.08,3.25]}/><meshStandardMaterial color="#438fba" transparent opacity={.72}/></mesh>
    {[-1.5,-.45,.65,1.55].map((x,i)=><group key={i} position={[x,-.8,-.65+(i%2)*1.1]}>
      <mesh position={[0,.42,0]}><boxGeometry args={[.62,.84,.62]}/><meshStandardMaterial color={active===0&&i===1?"#d78362":"#8a9db5"}/></mesh>
      <mesh position={[0,.9,0]}><boxGeometry args={[.68,.12,.68]}/><meshStandardMaterial color="#d7d5c8"/></mesh>
    </group>)}
    {[-1.65,1.6].map((x,i)=><group key={i} position={[x,-.25,.9]}>
      <mesh position={[0,.35,0]}><cylinderGeometry args={[.07,.1,.72,12]}/><meshStandardMaterial color="#795b42"/></mesh>
      <mesh position={[0,.82,0]}><sphereGeometry args={[.42,20,16]}/><meshStandardMaterial color="#4c986c"/></mesh>
    </group>)}
    <mesh position={[0,.95,-.7]}><boxGeometry args={[1.65,.16,.28]}/><meshStandardMaterial color="#d6bd81"/></mesh>
    <Html position={[0,1.55,0]} center distanceFactor={8}><span className="lh-scene-label">{["HEAVY RAIN · FLOOD RISK","DRAINAGE · MOVE WATER SAFELY","GREEN SPACES · ABSORB RUNOFF","RAISED BUILDINGS · REDUCE DAMAGE"][active%4]}</span></Html>
  </group>;
}
function EvidenceModel({active}:{active:number}) {
  return <group>
    <mesh position={[0,-.72,0]}><boxGeometry args={[4.4,.22,2.3]}/><meshStandardMaterial color="#9b795e"/></mesh>
    <mesh position={[-1.15,-.12,-.15]}><cylinderGeometry args={[.08,.12,.95,16]}/><meshStandardMaterial color="#aab9c4" metalness={.5}/></mesh>
    <mesh position={[-1.15,.4,-.15]} rotation={[0,0,-.45]}><cylinderGeometry args={[.13,.18,.75,20]}/><meshStandardMaterial color="#3d7893" metalness={.35}/></mesh>
    <mesh position={[-.82,.68,-.15]} rotation={[0,0,.4]}><cylinderGeometry args={[.11,.11,.42,20]}/><meshStandardMaterial color="#c5d7e2" transparent opacity={.75}/></mesh>
    <mesh position={[-1.15,-.18,.3]}><boxGeometry args={[.82,.06,.6]}/><meshStandardMaterial color="#dce4e6"/></mesh>
    {[-.35,.15,.65].map((x,i)=><group key={i} position={[x,-.12,.45]}>
      <mesh><cylinderGeometry args={[.12,.12,.55,20]}/><meshStandardMaterial color="#b9dce6" transparent opacity={.58}/></mesh>
      <mesh position={[0,-.17,0]}><cylinderGeometry args={[.1,.1,.08,20]}/><meshStandardMaterial color={["#72a6b8","#d18a63","#8aa979"][i]}/></mesh>
    </group>)}
    <group position={[1.25,-.05,-.15]}>
      <mesh><boxGeometry args={[.68,.45,.55]}/><meshStandardMaterial color="#d9e0df" metalness={.2}/></mesh>
      <mesh position={[0,.29,0]}><boxGeometry args={[.5,.08,.4]}/><meshStandardMaterial color="#536c73"/></mesh>
      <Html position={[0,.58,.1]} center distanceFactor={8}><span className="lh-scene-label">MEASURE</span></Html>
    </group>
    <Html position={[0,1.35,0]} center distanceFactor={8}><span className="lh-scene-label">{["OBSERVE CAREFULLY","RECORD WHAT YOU SEE","MEASURE AND COMPARE","DRAW A CONCLUSION"][active%4]}</span></Html>
  </group>;
}
function PrivacyModel({active}:{active:number}) {
  const labels=["PRIVATE DATA","SAFE CONNECTION","CHECK PERMISSIONS","THINK BEFORE SHARING"];
  return <group>
    <mesh position={[0,.12,0]}><icosahedronGeometry args={[.72,1]}/><meshStandardMaterial color="#5b8fc2" metalness={.18} roughness={.28}/></mesh>
    <mesh position={[0,.05,.68]}><torusGeometry args={[.23,.055,12,32]}/><meshStandardMaterial color="#f2d477" metalness={.4}/></mesh>
    <mesh position={[0,-.2,.7]}><boxGeometry args={[.42,.32,.12]}/><meshStandardMaterial color="#f2d477" metalness={.3}/></mesh>
    {Array.from({length:4},(_,i)=>{
      const a=i*Math.PI/2;
      const x=Math.cos(a)*1.55, y=Math.sin(a)*.85;
      return <group key={i}>
        <mesh position={[x/2,y/2,0]} rotation={[0,0,Math.atan2(y,x)]}><boxGeometry args={[Math.hypot(x,y),.035,.035]}/><meshStandardMaterial color={active===i?"#e7bd63":"#6b9caa"}/></mesh>
        <mesh position={[x,y,0]}><sphereGeometry args={[.22,20,16]}/><meshStandardMaterial color={active===i?"#e7bd63":"#477f8c"}/></mesh>
      </group>;
    })}
    <Html position={[0,1.65,0]} center distanceFactor={8}><span className="lh-scene-label">{labels[active%4]} · DIGITAL SAFETY</span></Html>
  </group>;
}

function Model({lessonId,active,watered,sunlight,raining,highFriction}:{lessonId:string;active:number;watered:boolean;sunlight:boolean;raining:boolean;highFriction:boolean}) {
  if(lessonId==="water"||lessonId==="weather") return <WaterModel active={active} raining={raining}/>;
  if(lessonId==="plants") return <PlantModel watered={watered} sunlight={sunlight}/>;
  if(lessonId==="reading"||lessonId==="stories"||lessonId==="languages"||lessonId==="french") return <ReadingModel active={active}/>;
  if(lessonId==="multiplication"||lessonId==="times-tables") return <MultiplicationModel active={active}/>;
  if(lessonId==="space") return <SolarModel active={active}/>;
  if(lessonId==="electricity"||lessonId==="circuit") return <CircuitModel active={active}/>;
  if(lessonId==="forces"||lessonId==="machines") return <ForcesModel active={active} highFriction={highFriction}/>;
  if(lessonId==="foodweb"||lessonId==="animals"||lessonId==="farming"||lessonId==="ecosystems-nigeria") return <FoodWebModel active={active}/>;
  if(lessonId==="materials") return <MaterialsModel active={active}/>;
  if(lessonId==="fractions") return <FractionModel active={active}/>;
  if(lessonId==="shapes") return <GeometryModel active={active}/>;
  if(lessonId==="measurement") return <MeasurementModel active={active}/>;
  if(lessonId==="money"||lessonId==="money-maths"||lessonId==="money-decisions"||lessonId==="creative-economics") return <MoneyModel active={active}/>;
  if(lessonId==="data-detectives") return <DataModel active={active}/>;
  if(lessonId==="climate-resilience") return <ClimateModel active={active}/>;
  if(lessonId==="evidence-lab") return <EvidenceModel active={active}/>;
  if(lessonId==="digital-citizenship") return <PrivacyModel active={active}/>;
  if(lessonId==="systems-thinking") return <SystemsModel active={active}/>;
  if(lessonId==="city-planners") return <CityModel active={active}/>;
  if(lessonId==="engineering-design") return <CodingModel active={active}/>;
  if(lessonId==="word-builders") return <ReadingModel active={active}/>;
  if(lessonId==="nigerian-ecosystems") return <FoodWebModel active={active}/>;
  if(lessonId==="coding"||lessonId==="engineering") return <CodingModel active={active}/>;
  if(lessonId==="nigeria"||lessonId==="earth"||lessonId==="geography") return <GeographyModel active={active}/>;
  if(lessonId==="history"||lessonId==="nigerian-history") return <HistoryModel active={active}/>;
  if(lessonId==="health"||lessonId==="health-body") return <HeartModel active={active}/>;
  if(lessonId==="music"||lessonId==="movement"||lessonId==="sound-music") return <WaveModel active={active}/>;
  if(lessonId==="art") return <ArtModel active={active}/>;
  if(lessonId==="citizenship") return <HistoryModel active={active}/>;
  return null;
}
function modelAccuracyNote(lessonId: string): string {
  if (lessonId === "water" || lessonId === "weather") return "The water cycle includes evaporation, transpiration, condensation, precipitation, sublimation, infiltration, groundwater flow and surface runoff/streamflow. Water is stored in oceans, lakes, rivers, soil, aquifers and ice. This is a conceptual diagram, not a measured hydrological simulation or scale drawing.";
  if (lessonId === "plants") return "Plant dry biomass comes mainly from carbon fixed from carbon dioxide in the air; soil supplies water and mineral nutrients. Photosynthesis uses light, water and CO₂ to make sugars and releases oxygen. Germination needs water, oxygen and a suitable temperature; light is not required by every seed to begin germinating.";
  if (lessonId === "space") return "The scene includes all eight planets, but their sizes, spacing and animation speeds are compressed and not to scale or to orbital-period ratios. Real planetary orbits are elliptical; the Sun’s gravity governs their motion. Reference: NASA Solar System Facts and NASA Planetary Fact Sheet.";
  if (["foodweb", "animals", "farming", "ecosystems-nigeria", "nigerian-ecosystems"].includes(lessonId)) return "This is a simplified, branching food-web with multiple feeding pathway examples, not a complete local ecosystem inventory. Arrows point from food to consumer; dead organisms and waste form detritus that decomposers break down, returning nutrients. The scene does not model population sizes or nutrient cycling rates.";
  if (["forces", "machines"].includes(lessonId)) return "The arrows identify weight, normal reaction and friction for a simplified sliding object. Arrow lengths are illustrative: this scene does not calculate force, mass, acceleration or a force balance. The speed change is qualitative, and friction depends on the surfaces and normal force.";
  if (["electricity", "circuit"].includes(lessonId)) return "This is a simplified circuit illustration. The switch state demonstrates an open or closed path; the model does not calculate charge flow, voltage, resistance or power. Use low-voltage learning kits only.";
  if (["fractions", "multiplication", "times-tables"].includes(lessonId)) return "The blocks show equal groups or parts. They are a visual aid, not a scale drawing of physical quantities.";
  if (["money", "money-maths", "money-decisions", "creative-economics"].includes(lessonId)) return "The values and objects are illustrative. Real prices, budgets and exchange rates change and should be checked for the relevant place and date.";
  if (["measurement", "data-detectives"].includes(lessonId)) return "The displayed values are illustrative data for comparing quantities. They are not measurements collected from a real experiment.";
  if (["digital-citizenship"].includes(lessonId)) return "This model illustrates privacy and permission concepts; it is not a live network-security test or a guarantee that a website is safe.";
  if (["climate-resilience"].includes(lessonId)) return "This is a conceptual flood-resilience scene. Actual flood risk depends on local elevation, drainage, rainfall, soil, river levels and infrastructure.";
  if (["evidence-lab"].includes(lessonId)) return "The equipment is illustrative. A reliable investigation also needs a clear method, suitable controls, repeated observations and recorded measurements.";
  if (["geography", "earth", "nigeria", "city-planners"].includes(lessonId)) return "The map shows 36 states plus the Federal Capital Territory using generalized ADM1 boundaries; it is a learning map, not a legal boundary product. River Niger and Benue are schematic, with their confluence near Lokoja; Kaduna, Gongola, Cross, Sokoto–Rima and Hadejia–Yobe are also indicated schematically. State outline colors show the predominant NAERLS agricultural zone; the expandable legend lists LGA exceptions. Ecological zones cross state borders and can vary within a state, so a state color is not a claim that every LGA belongs to the same zone. Humid Forest includes Lowland Rainforest, Freshwater Swamp Forest and Mangrove/Coastal Vegetation; Mid Altitude is also called the Jos Plateau. Boundary data: OpenStreetMap-derived Nigeria ADM1 layer, ODbL 1.0; see the map data source note.";
  if (["health", "health-body"].includes(lessonId)) return "This schematic shows four chambers, one-way valves, the aorta, venae cavae, pulmonary arteries and pulmonary veins. Blue/red are teaching conventions for lower/higher oxygen blood, not the actual colour of blood in the body. The drawing is not to scale or a clinical anatomy reference; it simplifies vessel branches and circulation timing.";
  if (["reading", "stories", "languages", "french", "word-builders"].includes(lessonId)) return "The book is a symbolic visual, not a model of how the brain reads or how language is processed. Pronunciation and spelling can vary by word and language.";
  if (["coding", "engineering", "engineering-design"].includes(lessonId)) return "The components represent a simplified input-process-output system. They are not a running program, circuit schematic or engineering specification.";
  if (["history", "nigerian-history", "citizenship"].includes(lessonId)) return "This is a conceptual scene, not a reconstruction of a specific historical site, event or cultural artefact. Check dates and primary sources for historical claims.";
  if (["music", "movement", "sound-music"].includes(lessonId)) return "The wave is an abstract representation of a repeating pattern. It is not a measured audio waveform and does not encode a particular pitch or loudness.";
  if (["art"].includes(lessonId)) return "This abstract composition illustrates colour, shape and arrangement; it does not represent a specific cultural style or artwork.";
  if (["materials"].includes(lessonId)) return "This is a simplified visual comparison of material properties. Real materials vary with composition, temperature, processing and test conditions.";
  if (["systems-thinking"].includes(lessonId)) return "The nodes and links are a schematic system map. Real systems may include delays, feedback loops, dependencies and relationships not shown here.";
  if (["shapes"].includes(lessonId)) return "The geometric forms are idealised mathematical shapes. Real objects may have manufacturing tolerances, surface texture and measurement uncertainty.";
  return "Interactive learning model: selected shapes and motions illustrate the lesson idea. They are simplified and are not to scale.";
}

export default function TopicScene3D({lessonId,active,ageBand}:Props) {
  const isCircuit = lessonId === "electricity" || lessonId === "circuit";
  const animatedModel = ["water", "weather", "space", "electricity", "circuit", "forces", "machines"].includes(lessonId);
  const [switchOpen, setSwitchOpen] = useState(false);
  const [plantWatered, setPlantWatered] = useState(true);
  const [plantSunlight, setPlantSunlight] = useState(true);
  const [rainEnabled, setRainEnabled] = useState(true);
  const [highFriction, setHighFriction] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const controlsRef = useRef<any>(null);
  const [reducedMotion, setReducedMotion] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [lowPower, setLowPower] = useState(() => typeof window !== "undefined" && (window.matchMedia("(max-width: 760px)").matches || (navigator.hardwareConcurrency || 4) <= 4));
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);
  useEffect(() => {
    setSwitchOpen(false);
    setPlantWatered(true);
    setPlantSunlight(true);
    setRainEnabled(true);
    setHighFriction(false);
    setAutoRotate(false);
    controlsRef.current?.reset();
  }, [lessonId]);
  const modelStage = isCircuit ? (switchOpen ? 1 : 0) : active;
  useEffect(() => {
    const media = window.matchMedia("(max-width: 760px)");
    const update = () => setLowPower(media.matches || (navigator.hardwareConcurrency || 4) <= 4);
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);
  return <section className={"lh-topic-model "+(ageBand==="innovators"?"is-advanced":"")} aria-label="Interactive three-dimensional topic model">
    <div className="lh-topic-model-heading"><div><span>INTERACTIVE MODEL / 3D</span><h3>{ageBand==="explorers"?"Turn the model and discover":"Inspect the system in three dimensions"}</h3></div><span>DRAG · ROTATE · ZOOM</span></div>
    <div className="lh-topic-canvas">
      <Canvas shadows={!lowPower} frameloop={reducedMotion || !animatedModel ? "demand" : "always"} camera={{position:[0,1.3,5.8],fov:40}} dpr={lowPower ? [1,1.12] : [1,1.5]} gl={{antialias:!lowPower,alpha:true,powerPreference:"high-performance"}}>
        <ambientLight intensity={.78}/>
        <hemisphereLight color="#fff7eb" groundColor="#53645b" intensity={.82}/>
        <directionalLight position={[4.5,6,4]} intensity={2.35} castShadow={!lowPower} shadow-mapSize-width={lowPower?512:1024} shadow-mapSize-height={lowPower?512:1024}/>
        <directionalLight position={[-4,2.5,-3]} intensity={.72} color="#a9d4e8"/>
        <pointLight position={[-3,2,2]} intensity={.82} color="#8fc8ff"/>
        {animatedModel ? <Float speed={1.1} rotationIntensity={.06} floatIntensity={.12}><Model lessonId={lessonId} active={modelStage} watered={plantWatered} sunlight={plantSunlight} raining={rainEnabled} highFriction={highFriction}/></Float> : <Model lessonId={lessonId} active={modelStage} watered={plantWatered} sunlight={plantSunlight} raining={rainEnabled} highFriction={highFriction}/>} 
        <ContactShadows position={[0,-1.14,0]} opacity={lowPower ? .12 : .28} scale={5.2} blur={2.8} far={3.4} resolution={lowPower ? 256 : 512} frames={1}/>
        <OrbitControls ref={controlsRef} autoRotate={autoRotate && !reducedMotion} autoRotateSpeed={.7} enablePan={false} minDistance={3.6} maxDistance={8} minPolarAngle={.35} maxPolarAngle={Math.PI*.78} enableDamping dampingFactor={.16} rotateSpeed={.66} zoomSpeed={.72}/>
      </Canvas>
    </div>
    {["geography", "earth", "nigeria", "city-planners"].includes(lessonId) && <NigeriaEcologicalZoneLegend />}
    <div className="lh-model-view-controls" role="group" aria-label="3D model view controls">
      <button type="button" onClick={() => controlsRef.current?.reset()} aria-label="Reset 3D model view">Reset view</button>
      <button type="button" onClick={() => setAutoRotate(value => !value)} aria-pressed={autoRotate} disabled={reducedMotion} aria-label={autoRotate ? "Stop automatic model rotation" : "Start automatic model rotation"}>{autoRotate ? "Stop rotation" : "Auto-rotate"}</button>
    </div>
    {(lessonId === "forces" || lessonId === "machines") && <div className="lh-experiment-controls" aria-label="Friction investigation">
      <div><span>FRICTION INVESTIGATION</span><b>{highFriction ? "The rougher surface creates more friction, so the ball moves more slowly." : "The smoother surface creates less friction, so the ball moves more quickly."}</b></div>
      <button type="button" onClick={() => setHighFriction(value => !value)} aria-pressed={highFriction}>{highFriction ? "Use a smoother surface" : "Use a rougher surface"}</button>
    </div>}
    {(lessonId === "water" || lessonId === "weather") && <div className="lh-experiment-controls" aria-label="Water cycle investigation">
      <div><span>WATER CYCLE INVESTIGATION</span><b>{rainEnabled ? "Rain is falling. Water returns to the surface and can collect in rivers and oceans." : "Rain has stopped. Water can still evaporate and condense before precipitation begins again."}</b></div>
      <button type="button" onClick={() => setRainEnabled(value => !value)} aria-pressed={rainEnabled}>{rainEnabled ? "Pause rainfall" : "Start rainfall"}</button>
    </div>}
    {lessonId === "plants" && <div className="lh-experiment-controls" aria-label="Plant growth experiment">
      <div><span>GROWTH INVESTIGATION</span><b>{plantWatered && plantSunlight ? "Water and light are available. Healthy growth also needs oxygen, suitable temperature and mineral nutrients." : plantWatered ? "Water is available, but the plant also needs light, oxygen, suitable temperature and mineral nutrients." : plantSunlight ? "Light is available, but the plant also needs water, oxygen, suitable temperature and mineral nutrients." : "The plant has limited water and light, so growth is restricted."}</b></div>
      <div className="lh-experiment-actions">
        <button type="button" onClick={() => setPlantWatered(value => !value)} aria-pressed={plantWatered}>{plantWatered ? "Remove water" : "Add water"}</button>
        <button type="button" onClick={() => setPlantSunlight(value => !value)} aria-pressed={plantSunlight}>{plantSunlight ? "Block sunlight" : "Add sunlight"}</button>
      </div>
    </div>}
    {isCircuit && <div className="lh-experiment-controls" aria-label="Circuit experiment">
      <div><span>TRY THE EXPERIMENT</span><b>{switchOpen ? "The switch is open. The bulb is off." : "The switch is closed. The bulb is glowing."}</b></div>
      <button type="button" onClick={() => setSwitchOpen(value => !value)} aria-pressed={switchOpen}>
        {switchOpen ? "Close the switch" : "Open the switch"}
      </button>
    </div>}
    <p className="lh-topic-model-accuracy" aria-label="Model accuracy note">{modelAccuracyNote(lessonId)}</p>
    <p className="lh-topic-model-note">{ageBand==="explorers"?"Use one finger to turn the model. What changes when you choose a different stage?":"Rotate the model to inspect its structure. Compare the components and explain how they interact."}</p>
  </section>;
}
