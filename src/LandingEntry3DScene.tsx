import { Canvas, useFrame } from "@react-three/fiber";
import { Component, useEffect, useRef, useState } from "react";
import type { ErrorInfo, ReactNode } from "react";
import type { Group } from "three";

function StudioEnvironment() {
  // Keep entry rendering cheap on mobile and avoid blocking the first frame.
  return null;
}

type AgeBand = "explorers" | "innovators";
type Variant = "home" | "landing" | "login";

class EntrySceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error, _info: ErrorInfo) {
    // Keep a graphics failure local to this decorative scene; the learning UI must remain usable.
    console.warn("Club House decorative 3D scene unavailable; using its static fallback.", error.message);
  }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function StaticBookFallback({ variant }: { variant: Variant }) {
  return <div className="nc-entry-static-fallback" role="img" aria-label="An illustrated open book" style={{position:"absolute",inset:0,minHeight:220,display:"grid",placeItems:"center",overflow:"hidden",background:"radial-gradient(ellipse at 50% 48%,rgba(255,255,255,.2),transparent 68%)"}}>
    <div className="nc-entry-static-orbit nc-entry-static-orbit-one" style={{position:"absolute",width:"76%",height:"48%",border:"1px solid rgba(170,170,170,.55)",borderRadius:"50%",transform:"rotate(-18deg)"}} />
    <div className="nc-entry-static-orbit nc-entry-static-orbit-two" style={{position:"absolute",width:"68%",height:"65%",border:"1px solid rgba(170,170,170,.38)",borderRadius:"50%",transform:"rotate(54deg)"}} />
    <div className="nc-entry-static-book" style={{position:"relative",display:"flex",width:"min(54%,280px)",height:"min(42%,190px)",minHeight:110,transform:"perspective(500px) rotateX(8deg) rotateZ(-7deg)",filter:"drop-shadow(0 18px 20px rgba(0,0,0,.18))"}}><span style={{flex:1,background:"linear-gradient(135deg,#e7e2d8,#bdb8ae)",borderRadius:"8px 2px 2px 8px",border:"1px solid rgba(80,80,80,.3)",boxShadow:"inset -7px 0 10px rgba(0,0,0,.12)"}}/><span style={{flex:1,background:"linear-gradient(225deg,#f4f1eb,#c9c5bc)",borderRadius:"2px 8px 8px 2px",border:"1px solid rgba(80,80,80,.3)",boxShadow:"inset 7px 0 10px rgba(0,0,0,.1)"}}/></div>
  </div>;
}

function LearningObject({ variant, ageBand, reducedMotion }: { variant: Variant; ageBand: AgeBand; reducedMotion: boolean }) {
  const root = useRef<Group>(null);
  const book = useRef<Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const host = document.querySelector<HTMLElement>(".nc-entry-3d-" + variant);
    if (!host) return;
    const move = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      pointer.current.x = Math.max(-1.5, Math.min(1.5, ((event.clientX - rect.left) / Math.max(1, rect.width) - .5) * 2));
      pointer.current.y = Math.max(-1.5, Math.min(1.5, ((event.clientY - rect.top) / Math.max(1, rect.height) - .5) * 2));
    };
    const reset = () => { pointer.current.x = 0; pointer.current.y = 0; };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("blur", reset);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("blur", reset); };
  }, [variant]);
  useFrame(({ clock }) => {
    if (!root.current) return;
    const t = clock.elapsedTime;
    const scroll = Math.min(1, Math.max(0, window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)));
    const motion = reducedMotion ? 0 : 1;
    root.current.rotation.y += ((pointer.current.x * .18 + scroll * .12) - root.current.rotation.y) * .035 * motion;
    root.current.rotation.x += ((-pointer.current.y * .1 + scroll * .035) - root.current.rotation.x) * .035 * motion;
    root.current.position.y = reducedMotion ? 0 : Math.sin(t * .55) * .055 + scroll * -.12;
    if (book.current) {
      book.current.rotation.z += ((pointer.current.x * -.045) - book.current.rotation.z) * .035 * motion;
      book.current.rotation.y += ((-.2 + Math.sin(t * .32) * .035) - book.current.rotation.y) * .025 * motion;
    }
  });
  const metal = variant === "home" ? "#dedbd4" : "#c9c9c9";
  const accent = variant === "home" ? (ageBand === "explorers" ? "#d7d0c3" : "#b9c1c8") : "#f0f0f0";
  return <group ref={root} scale={1.34}>
    <group ref={book} rotation={[-.16, -.2, -.12]}>
      <mesh position={[-.56,0,0]} castShadow receiveShadow><boxGeometry args={[1.08,1.45,.12]}/><meshStandardMaterial color={metal} metalness={.68} roughness={.28}/></mesh>
      <mesh position={[.56,0,0]} castShadow receiveShadow><boxGeometry args={[1.08,1.45,.12]}/><meshStandardMaterial color={accent} metalness={.52} roughness={.34}/></mesh>
      <mesh position={[0,0,.075]}><boxGeometry args={[.035,1.43,.035]}/><meshStandardMaterial color="#777777" metalness={.55} roughness={.32}/></mesh>
      {[-.82,-.56,-.3,.3,.56,.82].flatMap((x,i)=>[.38,.12,-.14,-.4].map((y,j)=><mesh key={`${i}-${j}`} position={[x,y,.078]}><boxGeometry args={[.22,.012,.008]}/><meshStandardMaterial color="#777777" roughness={.7}/></mesh>))}
    </group>
    <mesh position={[0,.34,-.12]} rotation={[.2,0,.12]} castShadow><torusGeometry args={[1.22,.018,8,96]}/><meshStandardMaterial color="#a7a7a7" metalness={.85} roughness={.22}/></mesh>
    <mesh position={[0,.46,-.12]} rotation={[1.18,.1,-.2]}><torusGeometry args={[1.02,.012,8,96]}/><meshStandardMaterial color="#777777" metalness={.8} roughness={.25}/></mesh>
    <mesh position={[-1.15,.72,.08]} castShadow><icosahedronGeometry args={[.19,2]}/><meshStandardMaterial color={accent} metalness={.72} roughness={.24}/></mesh>
    <mesh position={[1.18,-.15,.18]} castShadow><octahedronGeometry args={[.16,1]}/><meshStandardMaterial color="#8d8d8d" metalness={.8} roughness={.22}/></mesh>
    <mesh position={[0,1.08,-.18]}><sphereGeometry args={[.075,24,18]}/><meshStandardMaterial color="#f5f5f5" emissive="#777777" emissiveIntensity={.28}/></mesh>
  </group>;
}

export default function LandingEntry3DScene({ variant, ageBand = "explorers" }: { variant: Variant; ageBand?: AgeBand }) {
  const [reducedMotion, setReducedMotion] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [sceneVisible, setSceneVisible] = useState(true);
  const sceneHost = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);
  useEffect(() => {
    const host = sceneHost.current;
    if (!host || !("IntersectionObserver" in window)) return;
    let inView = true;
    const syncVisibility = () => setSceneVisible(inView && document.visibilityState === "visible");
    const observer = new IntersectionObserver(entries => {
      inView = Boolean(entries[0]?.isIntersecting);
      syncVisibility();
    }, { rootMargin: "120px 0px", threshold: 0.01 });
    observer.observe(host);
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);
  const quality = typeof window !== "undefined" && (window.matchMedia("(max-width: 760px)").matches || (navigator.hardwareConcurrency || 4) <= 6 || ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4);
  const fallback = <StaticBookFallback variant={variant} />;
  return <div ref={sceneHost} className={"nc-entry-3d nc-entry-3d-" + variant} role="img" aria-label="A softly floating open book with sculptural orbital rings.">
    <EntrySceneBoundary fallback={fallback}>
      <Canvas fallback={fallback} camera={{ position: [0, .2, 4.9], fov: 38 }} dpr={quality ? 1 : [1,1.2]} gl={{ antialias: !quality, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: false }} shadows={false} frameloop={reducedMotion || !sceneVisible ? "demand" : "always"}>
        <StudioEnvironment />
        <ambientLight intensity={.48}/>
        <directionalLight position={[3,4,4]} intensity={1.15}/>
        <pointLight position={[-3,1,2]} intensity={.35} color="#ffffff"/>
        <LearningObject variant={variant} ageBand={ageBand} reducedMotion={reducedMotion}/>
      </Canvas>
    </EntrySceneBoundary>
    <span className="nc-entry-3d-caption" aria-hidden="true">{variant === "login" ? "A SPACE FOR QUESTIONS" : variant === "landing" ? "CHOOSE YOUR WAY TO WONDER" : "LEARN / MAKE / DISCOVER"}</span>
  </div>;
}
