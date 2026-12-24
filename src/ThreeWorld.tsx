import {useRef} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {Float,Sparkles,ContactShadows,OrbitControls} from '@react-three/drei';
import * as THREE from 'three';

function Tree({position,scale=1}:{position:[number,number,number];scale?:number}){
 return <group position={position} scale={scale}><mesh position={[0,.55,0]} castShadow><cylinderGeometry args={[.09,.14,1.1,7]}/><meshStandardMaterial color="#8a593c"/></mesh><mesh position={[0,1.25,0]} castShadow><icosahedronGeometry args={[.65,1]}/><meshStandardMaterial color="#4d9869" roughness={.9}/></mesh><mesh position={[-.28,1.52,.03]} castShadow><icosahedronGeometry args={[.42,1]}/><meshStandardMaterial color="#73b77a" roughness={.9}/></mesh><mesh position={[.28,1.52,-.03]} castShadow><icosahedronGeometry args={[.4,1]}/><meshStandardMaterial color="#3d805d" roughness={.9}/></mesh></group>
}
function Island(){
 const ref=useRef<THREE.Group>(null);
 useFrame((state,dt)=>{if(ref.current){ref.current.rotation.y=Math.sin(state.clock.elapsedTime*.12)*.09;ref.current.position.y=Math.sin(state.clock.elapsedTime*.55)*.08}});
 return <group ref={ref}>
  <mesh position={[0,-.48,0]} receiveShadow castShadow><cylinderGeometry args={[3.5,2.7,.75,9,1]}/><meshStandardMaterial color="#98704d" roughness={1}/></mesh>
  <mesh position={[0,-.06,0]} receiveShadow><cylinderGeometry args={[3.48,3.48,.18,9]}/><meshStandardMaterial color="#78a96d" roughness={1}/></mesh>
  <Tree position={[-2.15,.05,-.8]} scale={1.05}/><Tree position={[2.05,.02,-.85]} scale={.85}/><Tree position={[2.45,.02,1.05]} scale={.7}/>
  <group position={[0,.05,-.55]}><mesh position={[0,.55,0]} castShadow><boxGeometry args={[1.55,1.05,1.2]}/><meshStandardMaterial color="#f2d7a0" roughness={.9}/></mesh><mesh position={[0,1.22,0]} castShadow rotation={[0,Math.PI/4,0]}><coneGeometry args={[1.15,.9,4]}/><meshStandardMaterial color="#b9684f" roughness={.85}/></mesh><mesh position={[0,.43,.615]}><boxGeometry args={[.32,.62,.04]}/><meshStandardMaterial color="#5d7d91"/></mesh><mesh position={[-.42,.7,.615]}><boxGeometry args={[.28,.28,.04]}/><meshStandardMaterial color="#7aa5ad" emissive="#365c62" emissiveIntensity={.25}/></mesh><mesh position={[.42,.7,.615]}><boxGeometry args={[.28,.28,.04]}/><meshStandardMaterial color="#7aa5ad" emissive="#365c62" emissiveIntensity={.25}/></mesh></group>
  <group position={[-.8,.22,1.15]}><mesh position={[0,.25,0]} castShadow><sphereGeometry args={[.32,16,12]}/><meshStandardMaterial color="#e98c58"/></mesh><mesh position={[0,.53,0]} castShadow><sphereGeometry args={[.23,16,12]}/><meshStandardMaterial color="#e98c58"/></mesh><mesh position={[-.14,.72,0]} rotation={[0,0,-.25]}><coneGeometry args={[.11,.32,5]}/><meshStandardMaterial color="#e98c58"/></mesh><mesh position={[.14,.72,0]} rotation={[0,0,.25]}><coneGeometry args={[.11,.32,5]}/><meshStandardMaterial color="#e98c58"/></mesh><mesh position={[-.08,.55,.2]}><sphereGeometry args={[.035,8,8]}/><meshBasicMaterial color="#26382e"/></mesh><mesh position={[.08,.55,.2]}><sphereGeometry args={[.035,8,8]}/><meshBasicMaterial color="#26382e"/></mesh></group>
  <Float speed={1.2} rotationIntensity={.18} floatIntensity={.35}><group position={[1.6,1.65,.3]}><mesh castShadow><dodecahedronGeometry args={[.42,0]}/><meshStandardMaterial color="#f1c96d" metalness={.1} roughness={.35}/></mesh><mesh position={[0,0,.39]}><sphereGeometry args={[.12,12,12]}/><meshBasicMaterial color="#fff2b4"/></mesh></group></Float>
 </group>
}
function Scene(){const sun=useRef<THREE.Mesh>(null);useFrame((s)=>{if(sun.current){sun.current.rotation.y=s.clock.elapsedTime*.12}});return <>
 <color attach="background" args={['#d8e9eb']}/><fog attach="fog" args={['#d8e9eb',10,22]}/>
 <ambientLight intensity={1.5}/><directionalLight position={[4,8,5]} intensity={2.3} castShadow shadow-mapSize={[1024,1024]}/><hemisphereLight args={['#d7f0ff','#7c9b74',.8]}/>
 <Float speed={.45} rotationIntensity={.05} floatIntensity={.12}><Island/></Float>
 <mesh ref={sun} position={[3.5,4,-4]}><sphereGeometry args={[.55,24,24]}/><meshBasicMaterial color="#ffd77d"/></mesh>
 <Sparkles count={55} scale={[8,5,7]} size={2.2} speed={.25} color="#fff5c6"/>
 <ContactShadows position={[0,-1.02,0]} opacity={.28} scale={9} blur={2.6} far={4}/>
 <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={1.05} maxPolarAngle={1.65} autoRotate autoRotateSpeed={.22} />
 </>}
export default function ThreeWorld(){return <Canvas dpr={[1,1.45]} camera={{position:[7,5.2,8.5],fov:38}} shadows gl={{antialias:true,alpha:false,powerPreference:'high-performance'}}><Scene/></Canvas>}
