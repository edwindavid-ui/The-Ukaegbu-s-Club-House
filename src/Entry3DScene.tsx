import { Canvas, useFrame } from "@react-three/fiber";
import {
  ACESFilmicToneMapping,
  CanvasTexture,
  MathUtils,
  SRGBColorSpace,
} from "three";
import { Component, lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import type { ErrorInfo, MutableRefObject, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import type { Group } from "three";
const LandingEntry3DScene = lazy(() => import("./LandingEntry3DScene"));

function StudioEnvironment() {
  // Avoid synchronous PMREM generation during entry-page startup. Direct lights
  // keep the book legible while reducing GPU setup cost, especially on iOS.
  return null;
}

type AgeBand = "explorers" | "innovators";
type Variant = "home" | "landing" | "login";

class EntrySceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error, _info: ErrorInfo) {
    console.warn("Club House decorative 3D scene unavailable; using its static fallback.", error.message);
  }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function makeCoverTexture(variant: Variant) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1400;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createLinearGradient(0, 0, 1024, 1400);
    gradient.addColorStop(0, "#4b4039");
    gradient.addColorStop(0.52, "#302b28");
    gradient.addColorStop(1, "#211f1d");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 1024, 1400);

    const glow = context.createRadialGradient(750, 240, 40, 650, 500, 820);
    glow.addColorStop(0, "rgba(255,255,255,.13)");
    glow.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, 1024, 1400);

    context.strokeStyle = "rgba(215,190,151,.78)";
    context.lineWidth = 5;
    context.strokeRect(54, 54, 916, 1292);
    context.strokeStyle = "rgba(215,190,151,.26)";
    context.lineWidth = 2;
    context.strokeRect(76, 76, 872, 1248);

    context.textAlign = "center";
    context.fillStyle = "#e9dfcf";
    context.font = "600 38px Georgia, serif";
    context.fillText("THE UKAEGBU'S", 512, 470);
    context.fillStyle = "#fff8ed";
    context.font = "500 104px Georgia, serif";
    context.fillText("CLUB HOUSE", 512, 600);
    context.fillStyle = "#cdb58e";
    context.fillRect(392, 665, 240, 3);
    context.fillStyle = "rgba(239,226,206,.8)";
    context.font = "500 25px Arial, sans-serif";
    context.fillText("READ · QUESTION · CREATE", 512, 735);
    if (variant === "login") {
      context.fillStyle = "rgba(239,226,206,.58)";
      context.font = "20px Arial, sans-serif";
      context.fillText("FIELD NOTES / 001", 512, 805);
    }
    context.fillStyle = "rgba(239,226,206,.48)";
    context.font = "22px Arial, sans-serif";
    context.fillText("LEARN / MAKE / DISCOVER", 512, 1260);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function StaticBookFallback({ variant }: { variant: Variant }) {
  return <div className="nc-entry-static-fallback" role="img" aria-label="A three-dimensional illustrated learning book">
    <div className="nc-entry-static-book">
      <span className="nc-entry-static-pages"/>
      <span className="nc-entry-static-cover">{variant === "login" ? "A SPACE FOR QUESTIONS" : "THE UKAEGBU’S CLUB HOUSE"}</span>
    </div>
  </div>;
}

function LearningObject({ variant, reducedMotion, pointer, motionProbe }: { variant: Variant; reducedMotion: boolean; pointer: MutableRefObject<{ x: number; y: number }>; motionProbe: MutableRefObject<HTMLSpanElement | null> }) {
  const root = useRef<Group>(null);
  const lastProbeFrame = useRef(-1);
  const book = useRef<Group>(null);
  const orbit = useRef<Group>(null);
  const coverTexture = useMemo(() => makeCoverTexture(variant), [variant]);

  useEffect(() => () => coverTexture.dispose(), [coverTexture]);

  useFrame(({ clock }, delta) => {
    if (!root.current) return;
    const time = clock.elapsedTime;
    const scroll = Math.min(1, Math.max(0, window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)));
    const spin = reducedMotion ? 0 : time * 0.235 + scroll * 0.28;
    root.current.rotation.y = MathUtils.damp(root.current.rotation.y, spin + pointer.current.x * 0.24, 3.1, delta);
    const probeFrame = Math.floor(time * 2);
    if (!reducedMotion && probeFrame !== lastProbeFrame.current) {
      lastProbeFrame.current = probeFrame;
      motionProbe.current?.setAttribute("data-frame", String(probeFrame));
      motionProbe.current?.setAttribute("data-rotation-y", root.current.rotation.y.toFixed(3));
    }
    root.current.rotation.x = MathUtils.damp(root.current.rotation.x, 0.12 - pointer.current.y * 0.14, 3.1, delta);
    root.current.position.y = reducedMotion ? 0 : Math.sin(time * 0.82) * 0.065 - scroll * 0.08;
    if (book.current) {
      book.current.rotation.z = MathUtils.damp(book.current.rotation.z, pointer.current.x * -0.045, 3.4, delta);
      book.current.rotation.x = MathUtils.damp(book.current.rotation.x, 0.025 + pointer.current.y * 0.035, 3.4, delta);
    }
    if (orbit.current && !reducedMotion) orbit.current.rotation.z = time * 0.12;
  });

  const coverMaterial = useMemo(() => ({ map: coverTexture, roughness: 0.48, metalness: 0.12 }), [coverTexture]);
  return <group ref={root} scale={1.26}>
    <group ref={book} rotation={[-0.08, -0.12, -0.045]}>
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.25, 1.62, 0.2]}/>
        <meshStandardMaterial color="#eee8dd" roughness={0.92}/>
      </mesh>
      <mesh position={[0, 0, 0.135]} castShadow receiveShadow>
        <boxGeometry args={[1.36, 1.74, 0.065]}/>
        <meshStandardMaterial color="#39312c" roughness={0.56} metalness={0.1}/>
      </mesh>
      <mesh position={[0, 0, -0.135]} castShadow receiveShadow>
        <boxGeometry args={[1.36, 1.74, 0.065]}/>
        <meshStandardMaterial color="#39312c" roughness={0.56} metalness={0.1}/>
      </mesh>
      <mesh position={[-0.67, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.16, 1.76, 0.34]}/>
        <meshStandardMaterial color="#262321" roughness={0.5} metalness={0.16}/>
      </mesh>
      <mesh position={[0, 0, 0.171]}>
        <planeGeometry args={[1.29, 1.67]}/>
        <meshStandardMaterial {...coverMaterial}/>
      </mesh>
      <mesh position={[0, 0, -0.171]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1.29, 1.67]}/>
        <meshStandardMaterial {...coverMaterial}/>
      </mesh>
      <mesh position={[0.632, 0, 0]} castShadow>
        <boxGeometry args={[0.018, 1.56, 0.205]}/>
        <meshStandardMaterial color="#f5eee2" roughness={0.9}/>
      </mesh>
      {[-0.52, -0.43, -0.34].map((y, index) => <mesh key={index} position={[0.644, y, 0]}>
        <boxGeometry args={[0.006, 0.008, 0.19]}/>
        <meshStandardMaterial color="#c6b9a4" roughness={0.95}/>
      </mesh>)}
      <mesh position={[0, 0.73, 0.176]}>
        <boxGeometry args={[0.35, 0.012, 0.006]}/>
        <meshStandardMaterial color="#cdb58e" metalness={0.45} roughness={0.35}/>
      </mesh>
    </group>
    <group ref={orbit}>
      <mesh position={[0, 0.12, -0.2]} rotation={[0.92, 0.1, -0.28]}>
        <torusGeometry args={[1.28, 0.012, 8, 112]}/>
        <meshStandardMaterial color="#c9b18c" metalness={0.78} roughness={0.24}/>
      </mesh>
      <mesh position={[0, 0.12, -0.2]} rotation={[1.35, 0.16, 0.52]}>
        <torusGeometry args={[1.38, 0.008, 8, 112]}/>
        <meshStandardMaterial color="#e8e1d5" metalness={0.58} roughness={0.34}/>
      </mesh>
    </group>
    <mesh position={[-1.22, 0.68, 0.12]} castShadow>
      <icosahedronGeometry args={[0.105, 1]}/>
      <meshStandardMaterial color="#cdb58e" metalness={0.72} roughness={0.24}/>
    </mesh>
    <mesh position={[1.22, -0.48, 0.1]} castShadow>
      <octahedronGeometry args={[0.09, 1]}/>
      <meshStandardMaterial color="#e5dfd4" metalness={0.64} roughness={0.28}/>
    </mesh>
  </group>;
}

export default function Entry3DScene({ variant, ageBand = "explorers" }: { variant: Variant; ageBand?: AgeBand }) {
  const pointer = useRef({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [sceneVisible, setSceneVisible] = useState(true);
  const sceneHost = useRef<HTMLDivElement>(null);
  const motionProbe = useRef<HTMLSpanElement>(null);
  const keepLoginSceneAlive = variant === "login";
  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const host = event.currentTarget;
    const rect = host.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2));
    const y = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2));
    pointer.current.x = x;
    pointer.current.y = y;
    const labels = Array.from(host.querySelectorAll<HTMLElement>(".nc-entry-word"));
    const factors = [0.35, 0.62, 0.46, 0.72, 0.28, 0.54];
    host.style.setProperty("--entry-pointer-x", (x * 18).toFixed(2) + "px");
    host.style.setProperty("--entry-pointer-y", (y * 14).toFixed(2) + "px");
    labels.forEach((label, index) => {
      const factor = factors[index] ?? 0.4;
      label.style.setProperty("--entry-word-x", (x * 24 * factor).toFixed(2) + "px");
      label.style.setProperty("--entry-word-y", (y * 18 * factor).toFixed(2) + "px");
    });
  };
  const handlePointerLeave = (event: ReactPointerEvent<HTMLDivElement>) => {
    pointer.current.x = 0;
    pointer.current.y = 0;
    event.currentTarget.style.setProperty("--entry-pointer-x", "0px");
    event.currentTarget.style.setProperty("--entry-pointer-y", "0px");
    event.currentTarget.querySelectorAll<HTMLElement>(".nc-entry-word").forEach(label => {
      label.style.setProperty("--entry-word-x", "0px");
      label.style.setProperty("--entry-word-y", "0px");
    });
  };
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, [keepLoginSceneAlive]);
  useEffect(() => {
    const host = sceneHost.current;
    if (keepLoginSceneAlive || !host || !("IntersectionObserver" in window)) return;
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
  const fallback = <StaticBookFallback variant={variant}/>;
  if (variant === "landing") return <Suspense fallback={<div className="nc-loading" role="status">Preparing your learning world…</div>}><LandingEntry3DScene variant="landing" ageBand={ageBand}/></Suspense>;
  const labels = ["READ", "QUESTION", "CREATE", "LEARN", "MAKE", "DISCOVER"];
  return <div ref={sceneHost} className={"nc-entry-3d nc-entry-3d-" + variant} data-entry-scene="book" role="img" aria-label="A dimensional hardcover learning book slowly rotating in a softly lit studio, with words that move gently as you explore." onPointerMove={handlePointerMove} onPointerLeave={handlePointerLeave}>
    <EntrySceneBoundary fallback={fallback}>
      <Canvas fallback={fallback} camera={{ position: [0, 0.12, 4.65], fov: 36 }} dpr={quality ? 1 : [1, 1.2]} gl={{ antialias: !quality, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: false }} shadows={false} frameloop={reducedMotion || (!keepLoginSceneAlive && !sceneVisible) ? "demand" : "always"}>
        <StudioEnvironment/>
        <ambientLight intensity={0.54}/>
        <directionalLight position={[3.2, 4.5, 4]} intensity={1.35}/>
        <pointLight position={[-3, 1.4, 2.5]} intensity={0.38} color="#f5e7d0"/>
        <LearningObject variant={variant} reducedMotion={reducedMotion} pointer={pointer} motionProbe={motionProbe}/>
      </Canvas>
    </EntrySceneBoundary>
    <div className="nc-entry-word-field" aria-hidden="true">
      {labels.map((word, index) => <span key={word} className={"nc-entry-word nc-entry-word-" + (index + 1)}>{word}</span>)}
    </div>
    <span ref={motionProbe} data-entry-motion-probe="login-book" data-frame="0" data-rotation-y="0" hidden aria-hidden="true"/>
    <span className="nc-entry-3d-caption" aria-hidden="true">{variant === "login" ? "A SPACE FOR QUESTIONS" : "LEARN / MAKE / DISCOVER"}</span>
  </div>;
}
