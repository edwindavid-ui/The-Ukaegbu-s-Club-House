import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef } from 'react';
import { ACESFilmicToneMapping, CanvasTexture, LatheGeometry, PCFSoftShadowMap, SRGBColorSpace, Vector2, type Group } from 'three';
import { Chess, type Square } from 'chess.js';

type World = 'chess' | 'words' | 'city';

type LabelProps = { text: string; position: [number, number, number]; fontSize: number; color: string; rotation?: [number, number, number] };
function CanvasLabel({ text, position, fontSize, color, rotation }: LabelProps) {
  const single = text.length === 1;
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = single ? 256 : 512;
    canvas.height = single ? 256 : 128;
    const context = canvas.getContext('2d');
    if (context) {
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = color;
      context.font = single ? '900 202px Arial, sans-serif' : '800 76px Arial, sans-serif';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(text, canvas.width / 2, canvas.height / 2, canvas.width - 18);
    }
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    map.needsUpdate = true;
    return map;
  }, [text, color, single]);
  useEffect(() => () => texture.dispose(), [texture]);
  const width = single ? fontSize * 1.18 : Math.max(fontSize * .65, fontSize * Math.min(text.length, 28) * .62);
  return <mesh position={position} rotation={rotation} renderOrder={single ? 12 : 4}><planeGeometry args={[width, fontSize * 1.1]}/><meshBasicMaterial map={texture} transparent depthTest={!single} depthWrite={false} toneMapped={false}/></mesh>;
}

const PROPERTIES=[['Start',0],['Palm Avenue',80],['Community',0],['Coral Street',100],['Market Fee',0],['Railway',160],['River Road',120],['Chance',0],['Garden Lane',140],['Hilltop Close',160],['Rest Stop',0],['Forest Drive',180],['Water Works',150],['Sunset Boulevard',200],['Oak Street',210],['Railway',160],['Meadow Way',220],['Community',0],['Lake View',240],['Harbour Road',260],['Free Parking',0],['Cedar Crescent',280],['Chance',0],['Mountain View',300],['Pine Avenue',320],['Railway',160],['Orchid Lane',340],['Market Fee',0],['Golden Square',360],['Palm Court',380],['Go to Rest',0],['Starlight Road',400],['Community',0],['Ocean Drive',420],['Railway',160],['Willow Way',440],['Chance',0],['Skyline Avenue',460],['Luxury Tax',0],['Grand Avenue',500]] as const;
const CHESS_PIECE_BODY = new LatheGeometry([
  new Vector2(0,0), new Vector2(.25,0), new Vector2(.34,.035), new Vector2(.37,.1),
  new Vector2(.34,.16), new Vector2(.27,.2), new Vector2(.22,.25), new Vector2(.18,.34),
  new Vector2(.16,.44), new Vector2(.2,.49), new Vector2(.24,.54), new Vector2(.2,.6),
  new Vector2(0,.62)
],32);
const colors=['#c98b72','#c98b72','#a6b7a5','#e4a35f','#7d9db5','#8e9fb4','#a6b58d','#8e9fb4','#a6b58d','#b98dba'];
const LETTER_POINTS:Record<string,number>={A:1,B:3,C:3,D:2,E:1,F:4,G:2,H:4,I:1,J:8,K:5,L:1,M:3,N:1,O:1,P:3,Q:10,R:1,S:1,T:1,U:1,V:4,W:4,X:8,Y:4,Z:10};
const TRIPLE_WORD=new Set(["0,0","0,7","0,14","7,0","7,14","14,0","14,7","14,14"]);
const DOUBLE_WORD=new Set(["1,1","2,2","3,3","4,4","7,7","10,10","11,11","12,12","13,13","1,13","2,12","3,11","4,10","10,4","11,3","12,2","13,1"]);
const TRIPLE_LETTER=new Set(["1,5","1,9","5,1","5,5","5,9","5,13","9,1","9,5","9,9","9,13","13,5","13,9"]);
const DOUBLE_LETTER=new Set(["0,3","0,11","2,6","2,8","3,0","3,7","3,14","6,2","6,6","6,8","6,12","7,3","7,11","8,2","8,6","8,8","8,12","11,0","11,7","11,14","12,6","12,8","14,3","14,11"]);
function Pillar({x,z,height=3,color='#b9a078'}:{x:number;z:number;height?:number;color?:string}){return <group position={[x,0,z]}><mesh position={[0,height/2,0]} castShadow><cylinderGeometry args={[.24,.32,height,8]}/><meshStandardMaterial color={color} roughness={.75}/></mesh><mesh position={[0,height,0]} castShadow><cylinderGeometry args={[.42,.42,.18,8]}/><meshStandardMaterial color={color}/></mesh><mesh position={[0,.12,0]}><cylinderGeometry args={[.42,.42,.2,8]}/><meshStandardMaterial color={color}/></mesh></group>}
function ChessPiece({type,color}:{type:'p'|'n'|'b'|'r'|'q'|'k';color:'w'|'b'}) {
  const pale=color==='w';
  const body=pale?'#f4e7cc':'#27332f';
  const accent=pale?'#c29b59':'#b89a63';
  return <group>
    <mesh geometry={CHESS_PIECE_BODY} position={[0,.05,0]} castShadow receiveShadow dispose={null}>
      <meshStandardMaterial color={body} metalness={pale?.14:.32} roughness={.27}/>
    </mesh>
    <mesh position={[0,.22,0]} castShadow><torusGeometry args={[.29,.03,10,32]}/><meshStandardMaterial color={accent} metalness={.68} roughness={.22}/></mesh>
    {type==='p'&&<mesh position={[0,.68,0]} castShadow><sphereGeometry args={[.17,24,20]}/><meshStandardMaterial color={body} metalness={pale?.08:.25} roughness={.25}/></mesh>}
    {type==='r'&&<group><mesh position={[0,.72,0]} castShadow><cylinderGeometry args={[.22,.18,.42,24]}/><meshStandardMaterial color={body} roughness={.28}/></mesh><mesh position={[0,.96,0]} castShadow><cylinderGeometry args={[.25,.25,.1,24]}/><meshStandardMaterial color={accent} metalness={.55}/></mesh>{Array.from({length:4},(_,i)=><mesh key={i} position={[Math.cos(i*Math.PI/2)*.17,1.05,Math.sin(i*Math.PI/2)*.17]} castShadow><boxGeometry args={[.12,.16,.12]}/><meshStandardMaterial color={body}/></mesh>)}</group>}
    {type==='n'&&<group rotation={[0,0,-.22]}><mesh position={[0,.72,0]} rotation={[0,0,-.18]} castShadow><coneGeometry args={[.2,.5,5]}/><meshStandardMaterial color={body} roughness={.3}/></mesh><mesh position={[.08,.91,.02]} castShadow><sphereGeometry args={[.14,20,16]}/><meshStandardMaterial color={body}/></mesh><mesh position={[.14,.94,.13]}><sphereGeometry args={[.035,12,10]}/><meshStandardMaterial color={accent} metalness={.6}/></mesh></group>}
    {type==='b'&&<group><mesh position={[0,.73,0]} castShadow><coneGeometry args={[.21,.48,24]}/><meshStandardMaterial color={body} roughness={.27}/></mesh><mesh position={[0,.99,0]} castShadow><sphereGeometry args={[.09,20,16]}/><meshStandardMaterial color={accent} metalness={.55}/></mesh></group>}
    {type==='q'&&<group><mesh position={[0,.72,0]} castShadow><coneGeometry args={[.23,.48,28]}/><meshStandardMaterial color={body} roughness={.24}/></mesh><mesh position={[0,.99,0]} castShadow><torusGeometry args={[.2,.035,10,28]}/><meshStandardMaterial color={accent} metalness={.7}/></mesh>{Array.from({length:5},(_,i)=><mesh key={i} position={[Math.cos(i*Math.PI*2/5)*.19,1.08,Math.sin(i*Math.PI*2/5)*.19]} castShadow><sphereGeometry args={[.065,16,12]}/><meshStandardMaterial color={accent} metalness={.7}/></mesh>)}</group>}
    {type==='k'&&<group><mesh position={[0,.72,0]} castShadow><coneGeometry args={[.23,.48,28]}/><meshStandardMaterial color={body} roughness={.24}/></mesh><mesh position={[0,1.08,0]} castShadow><boxGeometry args={[.09,.34,.09]}/><meshStandardMaterial color={accent} metalness={.7}/></mesh><mesh position={[0,1.12,0]} castShadow><boxGeometry args={[.28,.08,.09]}/><meshStandardMaterial color={accent} metalness={.7}/></mesh></group>}
  </group>;
}
function ChessWorld({fen,selected,targets,onSquare}:{fen:string;selected:Square|null;targets:string[];onSquare:(s:Square)=>void}){const game=useMemo(()=>new Chess(fen),[fen]);return <group><mesh rotation={[-Math.PI/2,0,0]} position={[0,-.22,0]} receiveShadow><planeGeometry args={[34,34]}/><meshStandardMaterial color="#243b36" roughness={1}/></mesh><mesh position={[0,-.03,0]} receiveShadow castShadow><boxGeometry args={[10.2,.5,10.2]}/><meshStandardMaterial color="#694d37" roughness={.8}/></mesh>{Array.from({length:8},(_,r)=>Array.from({length:8},(_,c)=>{const sq=('abcdefgh'[c]+(8-r)) as Square;const piece=game.get(sq);const chosen=selected===sq;const target=targets.includes(sq);return <group key={sq} position={[c-3.5,.24,r-3.5]} onClick={e=>{e.stopPropagation();onSquare(sq)}}><mesh receiveShadow><boxGeometry args={[1,.12,1]}/><meshStandardMaterial color={chosen?'#d9b75e':target?'#91b77e':(r+c)%2?'#7b5b43':'#ead9b9'} roughness={.72}/></mesh>{target&&<mesh position={[0,.09,0]}><cylinderGeometry args={[.15,.15,.025,20]}/><meshStandardMaterial color="#355d3e" emissive="#355d3e" emissiveIntensity={.2}/></mesh>}{piece&&<group position={[0,.13,0]}><ChessPiece type={piece.type} color={piece.color}/></group>}</group>}))}{Array.from({length:8},(_,i)=><group key={'coordinates-'+i}><CanvasLabel position={[i-3.5,.36,4.18]} fontSize={.28} color="#f1dfbd" text={'abcdefgh'[i].toUpperCase()}/><CanvasLabel position={[-4.18,.36,3.5-i]} fontSize={.28} color="#f1dfbd" text={String(8-i)}/></group>)}{[-1,1].map(side=><group key={side}>{[-1,1].map(z=><Pillar key={z} x={side*7.2} z={z*7.2} height={4.5} color="#b18b56"/>)}<mesh position={[side*7.2,4.8,0]}><boxGeometry args={[.55,.6,10]}/><meshStandardMaterial color="#6d5038"/></mesh></group>)}<CanvasLabel position={[0,2.1,-6.2]} fontSize={.55} color="#e8d6b6" text="THE CHESS KINGDOM"/><CanvasLabel position={[0,1.5,6.15]} fontSize={.22} color="#d9c59f" text="THINK AHEAD · MOVE WITH PURPOSE"/></group>}
function ScrabbleWorld({tiles,selected,placed,onCell,onRack}:{tiles:string[];selected:number|null;placed:{r:number;c:number;l:string}[];onCell:(r:number,c:number)=>void;onRack:(i:number)=>void}){return <group><mesh rotation={[-Math.PI/2,0,0]} position={[0,-.25,0]}><planeGeometry args={[30,30]}/><meshStandardMaterial color="#6e503a"/></mesh><mesh position={[0,-.02,0]} castShadow receiveShadow><boxGeometry args={[13,.5,14.8]}/><meshStandardMaterial color="#a8794f" roughness={.6}/></mesh>{Array.from({length:15},(_,r)=>Array.from({length:15},(_,c)=>{const tile=placed.find(t=>t.r===r&&t.c===c);const key=r+","+c;const star=r===7&&c===7;const premium=star?"★":TRIPLE_WORD.has(key)?"3W":DOUBLE_WORD.has(key)?"2W":TRIPLE_LETTER.has(key)?"3L":DOUBLE_LETTER.has(key)?"2L":"";const premiumColor=star?"#d6a957":premium==="3W"?"#a95e58":premium==="2W"?"#d58e9a":premium==="3L"?"#7897a4":premium==="2L"?"#9bb8ad":"#d8c49f";return <group key={r+'-'+c} position={[(c-7)*.82,.25,(r-7)*.82]} onClick={e=>{e.stopPropagation();onCell(r,c)}}><mesh receiveShadow><boxGeometry args={[.78,.1,.78]}/><meshStandardMaterial color={tile?'#d8c49f':star?'#d6a957':premium?premiumColor:(r+c)%2?'#d7c9ad':'#e8ddc7'}/></mesh>{!tile&&premium&&<CanvasLabel position={[0,.058,0]} rotation={[-Math.PI/2,0,0]} fontSize={.2} color="#fffaf1" text={premium}/>}{tile&&<group position={[0,.12,0]}><mesh castShadow><boxGeometry args={[.69,.19,.69]}/><meshStandardMaterial color="#f3e5c7" roughness={.6}/></mesh><CanvasLabel position={[0,.23,0]} rotation={[-Math.PI/2,0,0]} fontSize={.46} color="#241a17" text={tile.l}/><CanvasLabel position={[.23,.221,.23]} rotation={[-Math.PI/2,0,0]} fontSize={.105} color="#80694d" text={String(LETTER_POINTS[tile.l]||1)}/></group>}</group>}))}{[-1,1].map(side=><group key={side} position={[side*8.1,0,0]}><mesh position={[0,1.1,0]}><boxGeometry args={[.5,2,12]}/><meshStandardMaterial color="#81583d"/></mesh>{[-4,0,4].map(z=><mesh key={z} position={[0,2.3,z]}><boxGeometry args={[.65,.25,.65]}/><meshStandardMaterial color="#c99b61"/></mesh>)}</group>)}<CanvasLabel position={[0,2.3,-6.55]} fontSize={.48} color="#f4e4c6" text="THE WORD WORKSHOP"/>{tiles.map((letter,i)=>letter&&<group key={i} position={[(i-3)*.86,.38,6.62]} onClick={e=>{e.stopPropagation();onRack(i)}}><mesh castShadow><boxGeometry args={[.7,.2,.7]}/><meshStandardMaterial color={selected===i?'#91b77e':'#f3e5c7'} emissive={selected===i?'#355d3e':'#000000'} emissiveIntensity={selected===i?.18:0}/></mesh><CanvasLabel position={[0,.101,0]} rotation={[-Math.PI/2,0,0]} fontSize={.46} color="#241a17" text={letter}/><CanvasLabel position={[.23,.102,.23]} rotation={[-Math.PI/2,0,0]} fontSize={.105} color="#80694d" text={String(LETTER_POINTS[letter]||1)}/></group>)}<CanvasLabel position={[0,.36,7.18]} fontSize={.2} color="#f0dfc2" text="YOUR LETTER TILES"/></group>}
function citySpacePosition(index:number,player:number):[number,number,number]{
  const side=Math.floor(index/10),k=index%10;
  let x=0,z=0;
  if(side===0){x=5.7-k*1.27;z=5.7}
  else if(side===1){x=-5.7;z=5.7-k*1.27}
  else if(side===2){x=-5.7+k*1.27;z=-5.7}
  else{x=5.7;z=-5.7+k*1.27}
  return [x+(player?-.18:.18),.85,z];
}
function CityToken({space,player}:{space:number;player:number}){
  const group=useRef<Group>(null);
  const invalidate=useThree(state=>state.invalidate);
  const initialPosition=useRef(citySpacePosition(space,player));
  const currentSpace=useRef(space);
  const travel=useRef({from:space,steps:0,elapsed:1});
  useEffect(()=>{
    const from=currentSpace.current;
    const steps=(space-from+40)%40;
    currentSpace.current=space;
    travel.current=steps>20?{from:space,steps:0,elapsed:1}:{from,steps,elapsed:0};
    if(steps>0&&steps<=20)invalidate();
  },[space,invalidate]);
  useFrame((_,delta)=>{
    if(!group.current)return;
    const route=travel.current;
    if(!route.steps){const point=citySpacePosition(currentSpace.current,player);group.current.position.set(point[0],point[1],point[2]);return}
    route.elapsed+=delta;
    const progress=Math.min(1,route.elapsed/(route.steps*.12));
    const travelled=progress*route.steps;
    const segment=Math.min(route.steps-1,Math.floor(travelled));
    const blend=progress>=1?1:travelled-segment;
    const from=citySpacePosition((route.from+segment)%40,player);
    const to=citySpacePosition((route.from+segment+1)%40,player);
    group.current.position.set(from[0]+(to[0]-from[0])*blend,from[1]+Math.sin(blend*Math.PI)*.22,from[2]+(to[2]-from[2])*blend);
    if(progress>=1)route.steps=0;else invalidate();
  });
  return <group ref={group} position={initialPosition.current}>
    <mesh castShadow><dodecahedronGeometry args={[.27,1]}/><meshStandardMaterial color={player===0?'#b45f4d':'#557fa0'} metalness={.25} roughness={.3}/></mesh>
    <mesh position={[0,.31,0]}><sphereGeometry args={[.055,12,10]}/><meshStandardMaterial color="#f7e8c8" emissive="#f7e8c8" emissiveIntensity={.2}/></mesh>
  </group>;
}

function CityTree({position}:{position:[number,number,number]}) {
  return <group position={position}>
    <mesh position={[0,.48,0]} castShadow><cylinderGeometry args={[.09,.14,.96,8]}/><meshStandardMaterial color="#79583c" roughness={.9}/></mesh>
    <mesh position={[0,1.25,0]} castShadow><coneGeometry args={[.58,1.15,7]}/><meshStandardMaterial color="#456d50" roughness={.92}/></mesh>
    <mesh position={[0,1.82,0]} castShadow><coneGeometry args={[.39,.82,7]}/><meshStandardMaterial color="#5d845c" roughness={.9}/></mesh>
  </group>;
}
function CityLamp({position}:{position:[number,number,number]}) {
  return <group position={position}>
    <mesh position={[0,.78,0]} castShadow><cylinderGeometry args={[.045,.075,1.56,8]}/><meshStandardMaterial color="#39433e" metalness={.72} roughness={.3}/></mesh>
    <mesh position={[0,1.58,0]}><cylinderGeometry args={[.19,.13,.12,12]}/><meshStandardMaterial color="#c59b5c" metalness={.62} roughness={.28}/></mesh>
    <mesh position={[0,1.78,0]} castShadow><sphereGeometry args={[.13,14,12]}/><meshStandardMaterial color="#ffe2a1" emissive="#ffd27a" emissiveIntensity={.65} roughness={.25}/></mesh>
    <mesh position={[0,1.95,0]}><coneGeometry args={[.17,.12,12]}/><meshStandardMaterial color="#39433e" metalness={.65}/></mesh>
  </group>;
}
function CityFountain() {
  return <group position={[0,.48,0]}>
    <mesh position={[0,.08,0]} receiveShadow castShadow><cylinderGeometry args={[1.08,1.18,.22,32]}/><meshStandardMaterial color="#b7b6a7" roughness={.58}/></mesh>
    <mesh position={[0,.2,0]}><torusGeometry args={[.88,.075,10,36]}/><meshStandardMaterial color="#d6c9a9" metalness={.18} roughness={.42}/></mesh>
    <mesh position={[0,.24,0]}><cylinderGeometry args={[.82,.82,.035,32]}/><meshStandardMaterial color="#4d9aab" metalness={.28} roughness={.22} transparent opacity={.88}/></mesh>
    <mesh position={[0,.48,0]} castShadow><cylinderGeometry args={[.22,.3,.5,20]}/><meshStandardMaterial color="#b7b6a7" roughness={.55}/></mesh>
    <mesh position={[0,.82,0]}><sphereGeometry args={[.17,18,14]}/><meshStandardMaterial color="#8bd2dc" emissive="#3c9eaf" emissiveIntensity={.28} transparent opacity={.86}/></mesh>
    <mesh position={[0,.54,0]}><torusGeometry args={[.34,.045,8,24]}/><meshStandardMaterial color="#d8c9a8" roughness={.4}/></mesh>
  </group>;
}

function CityBuilding({height,color,variant}:{height:number;color:string;variant:number}) {
  const floors=Math.max(2,Math.floor(height/.58));
  return <group>
    <mesh position={[0,height/2,0]} castShadow receiveShadow>
      <boxGeometry args={[.68,height,.68]}/>
      <meshStandardMaterial color={color} roughness={.72} metalness={.04}/>
    </mesh>
    <mesh position={[0,.12,0]} castShadow>
      <boxGeometry args={[.76,.16,.76]}/>
      <meshStandardMaterial color="#d4bd98" roughness={.62}/>
    </mesh>
    {Array.from({length:floors},(_,floor)=>[-1,1].flatMap(side=>[
      <mesh key={floor+":front:"+side} position={[side*.17,.38+floor*.52,.347]}>
        <boxGeometry args={[.13,.2,.025]}/>
        <meshStandardMaterial color="#9fc7ce" emissive="#497d86" emissiveIntensity={.16} roughness={.22} metalness={.18}/>
      </mesh>,
      <mesh key={floor+":side:"+side} position={[.347,.38+floor*.52,side*.17]}>
        <boxGeometry args={[.025,.2,.13]}/>
        <meshStandardMaterial color="#9fc7ce" emissive="#497d86" emissiveIntensity={.16} roughness={.22} metalness={.18}/>
      </mesh>
    ]))}
    <mesh position={[0,.25,.35]}>
      <boxGeometry args={[.19,.38,.035]}/>
      <meshStandardMaterial color="#654a38" roughness={.78}/>
    </mesh>
    <mesh position={[0,height+.08,0]} castShadow>
      <boxGeometry args={[.78,.12,.78]}/>
      <meshStandardMaterial color="#d5c29f" roughness={.62}/>
    </mesh>
    {variant===0
      ? <mesh position={[0,height+.35,0]} castShadow><coneGeometry args={[.52,.5,4]}/><meshStandardMaterial color="#526c56" roughness={.88}/></mesh>
      : <group><mesh position={[0,height+.25,0]} castShadow><boxGeometry args={[.3,.3,.3]}/><meshStandardMaterial color="#b5a58a" roughness={.8}/></mesh><mesh position={[0,height+.52,0]}><cylinderGeometry args={[.035,.035,.28,8]}/><meshStandardMaterial color="#b9aa8e" metalness={.35}/></mesh></group>}
  </group>;
}
function CityWorld({positions,owners,houses}:{positions:number[];owners:number[];houses:number[]}){return <group><mesh rotation={[-Math.PI/2,0,0]} position={[0,-.25,0]}><planeGeometry args={[32,32]}/><meshStandardMaterial color="#314b40"/></mesh><mesh position={[0,-.02,0]} receiveShadow><boxGeometry args={[14,.5,14]}/><meshStandardMaterial color="#d6c5a5"/></mesh><mesh position={[0,.27,0]}><boxGeometry args={[8,.08,8]}/><meshStandardMaterial color="#73917a"/></mesh><mesh position={[0,.4,0]}><boxGeometry args={[4,.2,4]}/><meshStandardMaterial color="#52755d"/></mesh><group><mesh position={[0,.325,0]}><boxGeometry args={[.16,.018,5.4]}/><meshStandardMaterial color="#c7b98e" roughness={.9}/></mesh><mesh position={[0,.326,0]}><boxGeometry args={[5.4,.018,.16]}/><meshStandardMaterial color="#c7b98e" roughness={.9}/></mesh><CityFountain/>{[[-2.75,-2.75],[2.75,-2.75],[-2.75,2.75],[2.75,2.75]].map(([x,z],i)=><CityTree key={i} position={[x,.34,z]}/>)}</group>{Array.from({length:40},(_,i)=>{const side=Math.floor(i/10),k=i%10;let x=0,z=0;if(side===0){x=5.7-k*1.27;z=5.7}else if(side===1){x=-5.7;z=5.7-k*1.27}else if(side===2){x=-5.7+k*1.27;z=-5.7}else{x=5.7;z=-5.7+k*1.27}const price=PROPERTIES[i][1];const owned=owners[i]!==-1;const labelRotation:[number,number,number]=[-Math.PI/2,0,side===0?0:side===1?Math.PI/2:side===2?Math.PI:-Math.PI/2];return <group key={i} position={[x,.28,z]}><mesh castShadow receiveShadow><boxGeometry args={[1.16,.24,1.16]}/><meshStandardMaterial color={owned?(owners[i]===0?'#c78368':'#7398b6'):i%4===0?'#e0b96d':'#e8dfc9'}/></mesh>{price>0&&<mesh position={[0,.18,0]} castShadow><boxGeometry args={[.85,.12,.85]}/><meshStandardMaterial color={colors[Math.floor(i/4)%colors.length]}/></mesh>}<CanvasLabel position={[0,.31,0]} rotation={labelRotation} fontSize={.12} color="#2b332e" text={PROPERTIES[i][0].slice(0,12)}/>{houses[i]>0&&Array.from({length:houses[i]},(_,n)=><mesh key={n} position={[-.25+n*.16,.4,.1]} castShadow><boxGeometry args={[.14,.3,.2]}/><meshStandardMaterial color="#f0e4cb"/></mesh>)}</group>})}{[-1,1].map((s)=><group key={s}>{[0,1,2,3].map((n)=><group key={n} position={[s*(1.1+n*.7),.45,s*(.7+(n%2)*1.2)]}><CityBuilding height={1.4+n*.4} color={['#b86f59','#d0a16a','#6f8e9d','#9d8ab2'][n]} variant={n%2}/></group>)}</group>)}{[-1,1].flatMap(s=>[-1,1].map(t=><CityLamp key={s+":"+t} position={[s*7.45,.25,t*7.45]}/>))}{positions.map((pos,p)=><CityToken key={p} space={pos} player={p}/>)}</group>}
function SceneQualityController() {
  const { gl, size, setDpr, invalidate } = useThree();
  useEffect(() => {
    const deviceMemory = Number((navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4);
    const cores = navigator.hardwareConcurrency || 4;
    const constrained = deviceMemory <= 4 || cores <= 4;
    const compactViewport = size.width < 720;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, constrained ? 0.85 : compactViewport ? 1 : 1.15);
    setDpr(pixelRatio);
    gl.shadowMap.enabled = !constrained;
    gl.shadowMap.type = PCFSoftShadowMap;
    gl.setPixelRatio(pixelRatio);
    gl.setSize(size.width, size.height, false);
    invalidate();
    const onVisibility = () => { if (!document.hidden) invalidate(); };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [gl, size.width, size.height, setDpr, invalidate]);
  return null;
}

function WorldScene({world,fen,selected,targets,onSquare,rack,activeRack,tiles,onCell,onRack,positions,owners,houses}:{world:World;fen:string;selected:Square|null;targets:string[];onSquare:(s:Square)=>void;rack:string[];activeRack:number|null;tiles:{r:number;c:number;l:string}[];onCell:(r:number,c:number)=>void;onRack:(i:number)=>void;positions:number[];owners:number[];houses:number[]}){const controls=useRef<any>(null);useEffect(()=>{const reset=()=>controls.current?.reset();window.addEventListener('clubhouse-reset-board-view',reset);return()=>window.removeEventListener('clubhouse-reset-board-view',reset)},[]);return <Canvas shadows frameloop="demand" camera={{position:world==='chess'?[10,12,12]:world==='words'?[10,13,12]:[14,13,14],fov:37}} dpr={[0.7,1.15]} gl={{antialias:false,alpha:false,powerPreference:'low-power',toneMapping:ACESFilmicToneMapping,toneMappingExposure:1.08}}><color attach="background" args={[world==='chess'?'#172d2b':world==='words'?'#392b24':'#20372f']}/><fog attach="fog" args={[world==='chess'?'#172d2b':world==='words'?'#392b24':'#20372f',18,34]}/><ambientLight intensity={world==='words'?.72:.58}/><hemisphereLight color="#fff1d8" groundColor="#24332d" intensity={.72}/><directionalLight position={[7,12,6]} intensity={2.35} castShadow shadow-mapSize-width={768} shadow-mapSize-height={768} shadow-camera-far={36} shadow-bias={-0.00015}/><directionalLight position={[-5,5,-7]} intensity={.62} color="#b7d5e0"/><pointLight position={[-7,6,-6]} intensity={.65} color={world==='words'?'#f1b96e':'#c8d9bd'}/><SceneQualityController/><Suspense fallback={null}>{world==='chess'?<ChessWorld fen={fen} selected={selected} targets={targets} onSquare={onSquare}/>:world==='words'?<ScrabbleWorld tiles={rack} selected={activeRack} placed={tiles} onCell={onCell} onRack={onRack}/>:<CityWorld positions={positions} owners={owners} houses={houses}/>}</Suspense><OrbitControls ref={controls} makeDefault enableRotate enablePan enableZoom enableDamping dampingFactor={0.18} rotateSpeed={0.34} panSpeed={0.45} zoomSpeed={0.62} minDistance={8.5} maxDistance={22} minPolarAngle={0.5} maxPolarAngle={Math.PI / 2.15} screenSpacePanning target={[0,0,0]}/></Canvas>}
export default WorldScene;
