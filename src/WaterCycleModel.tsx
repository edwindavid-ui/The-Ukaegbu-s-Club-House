import { Canvas, useFrame } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";

function Cloud({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return <group position={position} scale={scale}>
    {([[0,0,0],[.65,.12,0],[-.58,.08,.04],[.12,.42,0]] as [number,number,number][]).map((p,i)=><mesh key={i} position={p} castShadow><sphereGeometry args={[i===3?.48:.58,32,24]}/><meshStandardMaterial color="#f8fbff" roughness={.92}/></mesh>)}
  </group>;
}
function Droplets() {
  const group=useRef<THREE.Group>(null);
  useFrame(({clock})=>{if(group.current)group.current.position.y=1.5+Math.sin(clock.elapsedTime*1.5)*.22;});
  return <group ref={group} position={[0,1.5,0]}>{Array.from({length:9},(_,i)=><mesh key={i} position={[(i%3-1)*.38,-Math.floor(i/3)*.48,0]} rotation={[0,0,Math.PI]}><sphereGeometry args={[.09,16,16]}/><meshStandardMaterial color="#63b8e5" metalness={.12} roughness={.18}/></mesh>)}</group>;
}
function WaterCycleScene() {
  return <>
    <color attach="background" args={["#c8e1ec"]}/>
    <fog attach="fog" args={["#c8e1ec",15,32]}/>
    <ambientLight intensity={1.15}/>
    <directionalLight position={[7,12,8]} intensity={2.2} castShadow shadow-mapSize={[1024,1024]}/>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-1.15,0]} receiveShadow><planeGeometry args={[40,40]}/><meshStandardMaterial color="#789b63" roughness={1}/></mesh>
    <mesh position={[0,-.65,-3]} rotation={[-.08,0,0]}><sphereGeometry args={[3.3,48,32,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color="#318fc0" roughness={.2} metalness={.08}/></mesh>
    <mesh position={[-5,.1,-2]} scale={[2.6,1.4,1.5]}><sphereGeometry args={[1,32,24]}/><meshStandardMaterial color="#6b9562" roughness={1}/></mesh>
    <mesh position={[5,.1,-2]} scale={[2.5,1.5,1.5]}><sphereGeometry args={[1,32,24]}/><meshStandardMaterial color="#719b65" roughness={1}/></mesh>
    <mesh position={[4,4,-4]}><sphereGeometry args={[.8,32,24]}/><meshBasicMaterial color="#ffd36d"/></mesh>
    <Cloud position={[-2.2,3.1,-2]} scale={1.05}/><Cloud position={[2.3,3.5,-2.8]} scale={.78}/>
    <group position={[-2.2,2.35,-1.7]}><Droplets/></group>
    <mesh position={[-2.5,1.7,-1.5]}><cylinderGeometry args={[.018,.018,1.7,8]}/><meshBasicMaterial color="#5aa9d6"/></mesh>
    <Html position={[4,5,-4]} center distanceFactor={10}><span className="nc-water-label sun">SUN · HEAT</span></Html>
    <Html position={[-2.2,4.25,-2]} center distanceFactor={10}><span className="nc-water-label">CONDENSATION</span></Html>
    <Html position={[-2.4,.35,-1.4]} center distanceFactor={10}><span className="nc-water-label">PRECIPITATION</span></Html>
    <Html position={[0,-.25,1]} center distanceFactor={10}><span className="nc-water-label">EVAPORATION</span></Html>
    <OrbitControls enablePan={false} enableZoom minDistance={7} maxDistance={15} minPolarAngle={.55} maxPolarAngle={1.45} target={[0,1,0]}/>
  </>;
}
export default function WaterCycleModel() {
  return <section className="nc-water-model" aria-label="Interactive three-dimensional water cycle model">
    <div className="nc-water-model-heading"><span>EXPLORE IN 3D</span><h2>Follow a drop of water</h2><p>Drag to look around. The sun warms the water, vapour rises, clouds form and rain returns it to Earth.</p></div>
    <div className="nc-water-canvas"><Canvas shadows dpr={[1,1.5]} camera={{position:[9,7,11],fov:38}} gl={{antialias:true,powerPreference:"low-power"}}><WaterCycleScene/></Canvas></div>
    <div className="nc-water-stages"><span><b>01</b> Evaporation</span><span><b>02</b> Condensation</span><span><b>03</b> Precipitation</span><span><b>04</b> Collection</span></div>
  </section>;
}