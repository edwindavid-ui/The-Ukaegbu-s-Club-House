import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Float, Html } from "@react-three/drei";
import { useRef } from "react";
import type { Group, Mesh } from "three";

type Props = { lessonId: string; active: number; ageBand: "explorers" | "innovators" };

function WaterModel({ active }: { active: number }) {
  const cloud = useRef<Group>(null);
  useFrame(({ clock }) => { if (cloud.current) cloud.current.position.x = Math.sin(clock.elapsedTime * .22) * .32; });
  return <group>
    <mesh position={[0,-1.05,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[5.8,4.4,1,1]}/><meshStandardMaterial color="#167d9b" roughness={.3} metalness={.15}/></mesh>
    <mesh position={[0,-.93,0]}><boxGeometry args={[5.8,.12,4.4]}/><meshStandardMaterial color="#0d5772"/></mesh>
    <mesh position={[-1.8,.25,-.5]}><sphereGeometry args={[.48,32,24]}/><meshStandardMaterial color="#f6bd4a" emissive="#f6a623" emissiveIntensity={active===0?1.4:.3}/></mesh>
    <group ref={cloud} position={[.2,1.35,0]}>
      {[[-.5,0,0],[0,.18,0],[.48,0,0],[.1,-.08,.22]].map(([x,y,z],i)=><mesh key={i} position={[x,y,z]}><sphereGeometry args={[.38,24,18]}/><meshStandardMaterial color="#f4f7f7" roughness={.9}/></mesh>)}
    </group>
    {Array.from({length:5},(_,i)=><mesh key={i} position={[-.65+i*.32,.55-(active===2?.12:0),.15]} rotation={[0,0,-.25]}><capsuleGeometry args={[.045,.2,5,10]}/><meshStandardMaterial color="#83d8f1" transparent opacity={active===2?.95:.45}/></mesh>)}
    <mesh position={[1.55,-.18,.1]}><coneGeometry args={[.36,.9,5]}/><meshStandardMaterial color="#78a66a"/></mesh>
    <Html position={[0,2.05,0]} center distanceFactor={8}><span className="lh-scene-label">EVAPORATION → CONDENSATION → RAIN</span></Html>
  </group>;
}
function PlantModel({ active }: { active:number }) {
  return <group>
    <mesh position={[0,-1,0]}><cylinderGeometry args={[1.3,1.45,.35,48]}/><meshStandardMaterial color="#79563a"/></mesh>
    <mesh position={[0,-.77,0]}><cylinderGeometry args={[.22,.3,.3,24]}/><meshStandardMaterial color="#9d7548"/></mesh>
    <mesh position={[0,.05,0]}><cylinderGeometry args={[.075,.11,1.7,16]}/><meshStandardMaterial color="#398c4c"/></mesh>
    {[[-.45,.35,0,.7], [.48,.68,0,-.7],[-.4,1.05,0,.8],[.38,1.25,0,-.75]].map(([x,y,z,r],i)=><mesh key={i} position={[x,y,z]} rotation={[0,0,r]}><sphereGeometry args={[.42,20,14,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color={i<2?"#4baf61":"#8acb69"} side={2}/></mesh>)}
    <mesh position={[0,1.15,.05]}><sphereGeometry args={[.2,24,18]}/><meshStandardMaterial color="#f0c64b" emissive={active===1?"#d9a52c":"#000000"} emissiveIntensity={active===1?.45:0}/></mesh>
    <Html position={[0,1.85,0]} center distanceFactor={8}><span className="lh-scene-label">SEED → ROOTS → SHOOT → LEAVES</span></Html>
  </group>;
}
function SolarModel({ active }: { active:number }) {
  const orbit=useRef<Group>(null);
  useFrame(({clock})=>{if(orbit.current)orbit.current.rotation.y=clock.elapsedTime*.16});
  return <group>
    <mesh><sphereGeometry args={[.48,40,32]}/><meshStandardMaterial color="#ffc54d" emissive="#ff9f22" emissiveIntensity={1.1}/></mesh>
    <group ref={orbit}>
      {[.85,1.25,1.72,2.25].map((r,i)=><group key={r}>
        <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[r,.008,8,100]}/><meshBasicMaterial color="#91a6d9" transparent opacity={.38}/></mesh>
        <mesh position={[r,0,0]}><sphereGeometry args={[i===2?.17:.1+i*.025,24,18]}/><meshStandardMaterial color={["#b7a08c","#d6a76b","#4c9ed8","#d66e55"][i]} emissive={active===1&&i===2?"#2d82cf":"#000"} emissiveIntensity={.35}/></mesh>
      </group>)}
    </group>
    <Html position={[0,1.85,0]} center distanceFactor={8}><span className="lh-scene-label">THE SUN HOLDS THE PLANETS IN ORBIT</span></Html>
  </group>;
}
function CircuitModel({ active }: { active:number }) {
  const bulb=useRef<Mesh>(null);
  useFrame(({clock})=>{if(bulb.current){const on=active!==1;bulb.current.scale.setScalar(on?1+.035*Math.sin(clock.elapsedTime*3):.88)}});
  return <group>
    <mesh position={[-1.35,-.72,0]}><boxGeometry args={[.72,.45,.5]}/><meshStandardMaterial color="#2876a9" metalness={.45}/></mesh>
    <mesh position={[-1.35,-.39,0]}><cylinderGeometry args={[.11,.11,.2,24]}/><meshStandardMaterial color="#c7d4dc" metalness={.8}/></mesh>
    <mesh ref={bulb} position={[1.25,.3,0]}><sphereGeometry args={[.36,32,24]}/><meshStandardMaterial color="#fff1ad" emissive="#ffcb54" emissiveIntensity={active===1?.05:1.8} transparent opacity={.95}/></mesh>
    <mesh position={[1.25,-.08,0]}><cylinderGeometry args={[.16,.2,.25,24]}/><meshStandardMaterial color="#aebbc2" metalness={.8}/></mesh>
    <mesh position={[0,-.9,0]}><torusGeometry args={[1.4,.035,10,80,Math.PI]}/><meshStandardMaterial color={active===1?"#7d8990":"#5bc9b2"} emissive={active===1?"#000":"#2b8b79"} emissiveIntensity={.7}/></mesh>
    <mesh position={[0,.1,0]} rotation={[0,0,Math.PI]}><torusGeometry args={[1.4,.035,10,80,Math.PI]}/><meshStandardMaterial color={active===1?"#7d8990":"#5bc9b2"} emissive={active===1?"#000":"#2b8b79"} emissiveIntensity={.7}/></mesh>
    <Html position={[0,1.25,0]} center distanceFactor={8}><span className="lh-scene-label">{active===1?"OPEN SWITCH · CIRCUIT BROKEN":"CLOSED LOOP · CURRENT CAN FLOW"}</span></Html>
  </group>;
}
function ForcesModel({active}:{active:number}) {
  const ball=useRef<Mesh>(null);
  useFrame(({clock})=>{if(ball.current)ball.current.position.x=-1.25+((clock.elapsedTime*.32)%(2.5));});
  return <group>
    <mesh position={[0,-.72,0]} rotation={[0,0,-.18]}><boxGeometry args={[3.7,.18,1.5]}/><meshStandardMaterial color="#d3a36e"/></mesh>
    <mesh ref={ball} position={[-1.25,-.1,0]}><sphereGeometry args={[.32,32,24]}/><meshStandardMaterial color={active===2?"#f28a42":"#4b9ed8"} metalness={.35} roughness={.28}/></mesh>
    <mesh position={[1.45,-.42,0]}><boxGeometry args={[.45,.55,1.5]}/><meshStandardMaterial color="#7d9a77"/></mesh>
    <Html position={[0,1.05,0]} center distanceFactor={8}><span className="lh-scene-label">GRAVITY PULLS · FRICTION RESISTS MOTION</span></Html>
  </group>;
}
function GenericModel({lessonId}:{lessonId:string}) {
  return <group>
    <mesh><sphereGeometry args={[.9,48,32]}/><meshStandardMaterial color="#69a9a0" roughness={.5}/></mesh>
    <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[1.3,.025,12,100]}/><meshStandardMaterial color="#e6bd63" metalness={.45}/></mesh>
    <Html position={[0,1.35,0]} center distanceFactor={8}><span className="lh-scene-label">{lessonId.toUpperCase()} · EXPLORE THE MODEL</span></Html>
  </group>;
}
function Model({lessonId,active}:{lessonId:string;active:number}) {
  if(lessonId==="water"||lessonId==="weather") return <WaterModel active={active}/>;
  if(lessonId==="plants") return <PlantModel active={active}/>;
  if(lessonId==="space") return <SolarModel active={active}/>;
  if(lessonId==="electricity"||lessonId==="circuit") return <CircuitModel active={active}/>;
  if(lessonId==="forces"||lessonId==="machines") return <ForcesModel active={active}/>;
  return <GenericModel lessonId={lessonId}/>;
}
export default function TopicScene3D({lessonId,active,ageBand}:Props) {
  return <section className={"lh-topic-model "+(ageBand==="innovators"?"is-advanced":"")} aria-label="Interactive three-dimensional topic model">
    <div className="lh-topic-model-heading"><div><span>INTERACTIVE MODEL / 3D</span><h3>{ageBand==="explorers"?"Turn the model and discover":"Inspect the system in three dimensions"}</h3></div><span>DRAG · ROTATE · ZOOM</span></div>
    <div className="lh-topic-canvas">
      <Canvas camera={{position:[0,1.3,5.8],fov:42}} dpr={[1,1.5]} gl={{antialias:true,alpha:true}}>
        <ambientLight intensity={1.15}/><directionalLight position={[4,5,4]} intensity={2.1}/><pointLight position={[-3,2,2]} intensity={1.1} color="#8fc8ff"/>
        <Float speed={1.1} rotationIntensity={.06} floatIntensity={.12}><Model lessonId={lessonId} active={active}/></Float>
        <OrbitControls enablePan={false} minDistance={3.6} maxDistance={8} minPolarAngle={.35} maxPolarAngle={Math.PI*.78} enableDamping dampingFactor={.08}/>
      </Canvas>
    </div>
    <p className="lh-topic-model-note">{ageBand==="explorers"?"Use one finger to turn the model. What changes when you choose a different stage?":"Rotate the model to inspect its structure. Compare the components and explain how they interact."}</p>
  </section>;
}
