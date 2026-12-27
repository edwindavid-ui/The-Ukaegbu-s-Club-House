import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import { chooseLocalMove } from './chess-engine';
import './game-worlds.css';
import './living-clubhouse.css';
const WorldScene = lazy(() => import('./GameWorldScene'));

type World = 'chess' | 'words' | 'city';
let gameAudioContext: AudioContext | null = null;
function playGameChime(kind: "move" | "success" | "roll") {
  try {
    const AudioContextClass = window.AudioContext;
    if (!AudioContextClass) return;
    gameAudioContext ||= new AudioContextClass();
    const context = gameAudioContext;
    void context.resume();
    const notes = kind === "success" ? [659.25, 783.99, 987.77] : kind === "roll" ? [440, 554.37] : [523.25, 659.25];
    const now = context.currentTime;
    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, now + index * 0.075);
      gain.gain.setValueAtTime(0.0001, now + index * 0.075);
      gain.gain.exponentialRampToValueAtTime(0.055, now + index * 0.075 + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.075 + 0.19);
      oscillator.connect(gain); gain.connect(context.destination);
      oscillator.start(now + index * 0.075); oscillator.stop(now + index * 0.075 + 0.21);
    });
  } catch { /* Sound is optional; gameplay must never depend on audio. */ }
}

const WORDS:Record<string,string>={STAR:'A bright object in space that makes its own light.',MOON:'Earth’s natural satellite.',SUN:'The star at the centre of our solar system.',TREE:'A tall plant with a woody trunk.',BOOK:'Pages joined together to share information or a story.',RIVER:'A natural stream of flowing water.',PLANT:'A living thing that usually makes food using sunlight.',WATER:'A liquid that living things need.',LIGHT:'Energy that lets us see.',EARTH:'Our home planet.',CLOUD:'A visible collection of tiny water droplets or ice crystals.',BIRD:'An animal with feathers, wings and a beak.',FISH:'An aquatic animal that breathes using gills.',SCHOOL:'A place where people learn.',FRIEND:'Someone you care about and enjoy spending time with.',GAME:'An activity with rules and a goal.',RAIN:'Water falling from clouds.',SPACE:'The vast region beyond Earth’s atmosphere.',APPLE:'A crisp fruit that grows on a tree.',HOUSE:'A building where people live.',CAT:'A small domesticated animal that often purrs.',DOG:'A domesticated animal known for its sense of smell.',BALL:'A round object used in many games.',MILK:'A nutritious liquid produced by mammals.',FARM:'Land used to grow crops or raise animals.',FROG:'An amphibian with strong hind legs for jumping.',FIRE:'Heat and light produced by burning.',WIND:'Moving air.',SAND:'Small grains of rock or minerals.',SEED:'A part of a plant that can grow into a new plant.',SHELL:'A hard outer covering that protects some animals.',SMILE:'A happy expression made with the mouth.',TRAIN:'A series of connected railway vehicles.',BRAVE:'Showing courage when something is difficult.',CLEAN:'Free from dirt or unwanted material.',GREEN:'The colour often seen in healthy leaves.',HAPPY:'Feeling or showing pleasure.',QUICK:'Moving or happening fast.',SOUND:'Something heard when vibrations travel to the ear.',HEART:'A muscular organ that pumps blood around the body.',BRAIN:'The organ that controls thought, movement and many body functions.',OCEAN:'A very large body of salty water.',STONE:'A small piece of rock.',FRUIT:'The part of a plant that often contains seeds.',GRASS:'A common plant with narrow leaves.',CHAIR:'A piece of furniture made for one person to sit on.',TABLE:'Furniture with a flat top and supporting legs.',SMALL:'Little in size or amount.',THINK:'To use the mind to consider an idea.',LEARN:'To gain knowledge or a skill.',SHARE:'To use or have something with another person.',BUILD:'To make something by putting parts together.',ANIMAL:'A living thing that can move, grow and need food.',BEACH:'A place where land meets the sea or a lake.',BERRY:'A small juicy fruit.',BLACK:'The darkest colour, like the night sky without stars.',BLUE:'The colour of a clear daytime sky.',BODY:'The whole physical structure of a person or animal.',BREAD:'A food made by baking flour and water.',BRUSH:'A tool with bristles used for cleaning or painting.',CIRCLE:'A round flat shape with no corners.',COLOUR:'What we see when light reflects from an object.',DANCE:'To move your body in time with music.',DRESS:'A piece of clothing that usually covers the body and legs.',EAR:'The part of the body used for hearing.',EGG:'A food laid by birds and some other animals.',FAMILY:'A group of people who care for one another.',FLOWER:'The part of many plants that makes seeds.',FOOD:'What living things eat to get energy and grow.',FUNNY:'Something that makes people laugh.',GIANT:'A very large person or thing in a story.',GRAPE:'A small round fruit that grows in bunches.',HONEY:'A sweet food made by bees.',HORSE:'A large animal that people can ride.',JUICE:'A drink made from fruit or vegetables.',KITE:'A light object flown in the wind on a string.',LAUGH:'To make a happy sound when something is funny.',LEAF:'The flat part of a plant that often makes food.',LEMON:'A yellow fruit with a sour taste.',MAGIC:'Special powers or tricks that seem impossible.',MOUSE:'A small animal with fur, whiskers and a long tail.',MUSIC:'Sounds arranged to be enjoyable or meaningful.',NIGHT:'The time when it is dark outside.',PAPER:'A thin material used for writing and drawing.',PARTY:'A gathering where people celebrate together.',PENCIL:'A tool used for writing or drawing.',PINK:'A colour made by mixing red and white.',QUEEN:'A woman who rules a kingdom or is married to a king.',QUIET:'Making very little noise.',RABBIT:'A small furry animal with long ears.',ROAD:'A path made for vehicles to travel on.',ROUND:'Shaped like a circle or a ball.',SEVEN:'The number that comes after six.',SHIP:'A large boat that travels on water.',SHOE:'Something worn on a foot to protect it.',SLEEP:'The time when the body rests.',SOCK:'A soft piece of clothing worn on a foot.',STORY:'A description of events, real or imagined.',TIGER:'A large wild cat with dark stripes.',TOOTH:'A hard white part in the mouth used for biting and chewing.',YELLOW:'The bright colour of the sun in many pictures.'};
const OLDER_WORDS:Record<string,string>={...WORDS,ATOM:'The smallest unit of an element that keeps its chemical identity.',ENERGY:'The ability to cause change or do work.',GRAVITY:'The force of attraction between objects with mass.',ORBIT:'The curved path one object follows around another in space.',HABITAT:'The natural place where an organism lives.',ECOSYSTEM:'A community of living things interacting with their environment.',EVAPORATION:'The change from liquid water into water vapour.',CONDENSATION:'The change of a gas into a liquid when it cools.',PHOTOSYNTHESIS:'The process plants use to make sugars from light, water and carbon dioxide.',FRACTION:'A number representing equal parts of a whole.',DECIMAL:'A way to write numbers using a decimal point.',VARIABLE:'A symbol that represents a value that can change.',CLIMATE:'The long-term pattern of weather in a region.',NUTRIENT:'A substance an organism needs to grow and stay healthy.',PRODUCER:'An organism that makes its own food, usually using sunlight.',CONSUMER:'An organism that gets energy by eating other organisms.',GEOMETRY:'The branch of mathematics that studies shapes, sizes and space.',ANGLE:'The amount of turn between two lines or rays.',MULTIPLE:'A number made by multiplying another number by an integer.',EVIDENCE:'Information used to support or test an explanation.',ANALYSIS:'A careful examination of information to understand it.',HYPOTHESIS:'A testable proposed explanation for an observation.',INFERENCE:'A conclusion drawn from evidence and reasoning.',PERCENTAGE:'A number expressed as a fraction of one hundred.',RATIO:'A comparison of two quantities by division.',PROBABILITY:'A measure of how likely an event is to happen.',DEMOCRACY:'A system in which people have a role in choosing how they are governed.',CITIZEN:'A member of a community or country with rights and responsibilities.',SUSTAINABLE:'Able to continue without using up resources or causing unacceptable harm.',BIODIVERSITY:'The variety of living organisms in an area or across Earth.',RESILIENT:'Able to recover or adapt after difficulty or change.',INNOVATION:'A new idea, method or product that creates useful improvement.',ENTREPRENEUR:'A person who organises a project or business and takes on its risks.',REVENUE:'Money received from selling goods or providing services.',PROFIT:'Money remaining after costs have been subtracted from revenue.',BUDGET:'A plan for expected income and spending.',INTEREST:'Money paid for borrowing or earned from saving.',CREDIT:'An arrangement that allows money to be borrowed and repaid later.',DEBT:'Money that is owed to another person or organisation.',OPPORTUNITY:'A situation that makes it possible to do something useful.',CONSERVATION:'The careful protection and management of nature and resources.',PREDATOR:'An animal that hunts and eats another animal.',PREY:'An animal that is hunted and eaten by another animal.',ALGORITHM:'A clear sequence of steps for solving a problem.',DEBUGGING:'Finding and correcting errors in a program or system.',CIRCUIT:'A complete path through which electric current can flow.',ENGINEERING:'Using science and mathematics to design and improve solutions.',STATISTICS:'The study of collecting, organising and interpreting data.',CORRELATION:'A relationship in which two variables change together.',CAUSATION:'A relationship in which one event or factor produces an effect.',TRADEOFF:'A balance in which gaining one benefit means giving up another.',ADAPTATION:'A feature or behaviour that helps an organism survive in its environment.',ATMOSPHERE:'The layer of gases surrounding a planet.',AVERAGE:'A value found by adding a set of numbers and dividing by how many there are.',CARBON:'An element found in living things and many materials.',CIRCUITRY:'The connected parts that allow electricity to flow through a device.',COMPOUND:'A substance made when two or more different elements chemically join.',CONDUCTOR:'A material that allows heat or electricity to pass through it easily.',DATASET:'A collection of related facts or measurements.',DECOMPOSER:'An organism that breaks down dead material and returns nutrients to the environment.',DENSITY:'How much mass is contained in a given volume.',DEPRECIATION:'A decrease in the value of an asset over time.',DISTRIBUTION:'The way values or organisms are spread across an area or dataset.',DIVIDEND:'A number that is divided by another number.',EQUATION:'A mathematical statement showing that two expressions are equal.',ESTIMATE:'A close answer found using available information rather than an exact calculation.',EXPENDITURE:'Money spent by a person, business or organisation.',FACTOR:'A number or condition that helps produce a result.',FRACTIONAL:'Relating to a part of a whole rather than a complete unit.',FREQUENCY:'How often an event happens in a set period or group.',FUNCTION:'A rule that connects an input to an output.',INFLATION:'A general rise in prices that reduces what money can buy.',LIABILITY:'Money or another obligation that is owed.',MARGIN:'The difference between a selling price and a cost, or a space around a page.',MEASUREMENT:'A number and unit used to describe the size or amount of something.',MIGRATION:'The movement of people or animals from one place to another.',MODE:'The value that appears most often in a set of data.',MUTATION:'A change in the genetic information of an organism.',PARALLEL:'Lines or paths that stay the same distance apart and never meet.',PERIMETER:'The total distance around the outside of a shape.',POLLINATION:'The transfer of pollen that helps flowering plants reproduce.',PRINCIPAL:'The original amount of money borrowed or invested before interest.',PROPORTION:'A statement that two ratios are equal.',RESOURCE:'A useful material, skill or supply that people can use.',SEQUENCE:'An ordered set of numbers, events or instructions.',SIMULATION:'A model that imitates how a real system may behave.',SOLUBILITY:'How well a substance can dissolve in a liquid.',VARIABLES:'Factors or quantities that can change in an experiment or model.',VELOCITY:'The speed of an object in a particular direction.',VOLUME:'The amount of space occupied by an object or substance.',WATERSHED:'An area of land where water drains into the same river or body of water.'};
const LETTERS='EEEEEEEEAAAAAAAIIIIIIIOOOOOONNNNNNRRRRRRTTTTTTLLLLSSSSUUUUDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ';
const VALUES:Record<string,number>={A:1,B:3,C:3,D:2,E:1,F:4,G:2,H:4,I:1,J:8,K:5,L:1,M:3,N:1,O:1,P:3,Q:10,R:1,S:1,T:1,U:1,V:4,W:4,X:8,Y:4,Z:10};
const PROPERTIES=[['Start',0],['Palm Avenue',80],['Community',0],['Coral Street',100],['Market Fee',0],['Railway',160],['River Road',120],['Chance',0],['Garden Lane',140],['Hilltop Close',160],['Rest Stop',0],['Forest Drive',180],['Water Works',150],['Sunset Boulevard',200],['Oak Street',210],['Railway',160],['Meadow Way',220],['Community',0],['Lake View',240],['Harbour Road',260],['Free Parking',0],['Cedar Crescent',280],['Chance',0],['Mountain View',300],['Pine Avenue',320],['Railway',160],['Orchid Lane',340],['Market Fee',0],['Golden Square',360],['Palm Court',380],['Go to Rest',0],['Starlight Road',400],['Community',0],['Ocean Drive',420],['Railway',160],['Willow Way',440],['Chance',0],['Skyline Avenue',460],['Luxury Tax',0],['Grand Avenue',500]] as const;
type WordTile={r:number;c:number;l:string};
const TRIPLE_WORD=new Set(["0,0","0,7","0,14","7,0","7,14","14,0","14,7","14,14"]);
const DOUBLE_WORD=new Set(["1,1","2,2","3,3","4,4","7,7","10,10","11,11","12,12","13,13","1,13","2,12","3,11","4,10","10,4","11,3","12,2","13,1"]);
const TRIPLE_LETTER=new Set(["1,5","1,9","5,1","5,5","5,9","5,13","9,1","9,5","9,9","9,13","13,5","13,9"]);
const DOUBLE_LETTER=new Set(["0,3","0,11","2,6","2,8","3,0","3,7","3,14","6,2","6,6","6,8","6,12","7,3","7,11","8,2","8,6","8,8","8,12","11,0","11,7","11,14","12,6","12,8","14,3","14,11"]);
function premiumAt(r:number,c:number){const key=r+","+c;return {letter:TRIPLE_LETTER.has(key)?3:DOUBLE_LETTER.has(key)?2:1,word:TRIPLE_WORD.has(key)?3:DOUBLE_WORD.has(key)?2:1};}
function lineThrough(tile:WordTile,axis:"row"|"column",board:Map<string,string>):WordTile[]{
  let r=tile.r,c=tile.c;
  if(axis==="row")while(board.has(r+","+(c-1)))c--;
  else while(board.has((r-1)+","+c))r--;
  const line:WordTile[]=[];
  if(axis==="row"){while(board.has(r+","+c)){line.push({r,c,l:board.get(r+","+c)||""});c++;}}
  else{while(board.has(r+","+c)){line.push({r,c,l:board.get(r+","+c)||""});r++;}}
  return line.length>1?line:[];
}
function formedWordLines(tiles:WordTile[],freshTiles:WordTile[]){
  const board=new Map(tiles.map(tile=>[tile.r+","+tile.c,tile.l]));
  const lines=new Map<string,WordTile[]>();
  for(const tile of freshTiles)for(const axis of ["row","column"] as const){
    const line=lineThrough(tile,axis,board);
    if(line.length)lines.set(axis+":"+line[0].r+","+line[0].c,line);
  }
  return Array.from(lines.values());
}
function scoreFormedWords(lines:WordTile[][],freshTiles:WordTile[]){
  const fresh=new Set(freshTiles.map(tile=>tile.r+","+tile.c));
  let total=0;
  for(const line of lines){
    let letters=0,wordMultiplier=1;
    for(const tile of line){
      let points=VALUES[tile.l]||1;
      if(fresh.has(tile.r+","+tile.c)){const bonus=premiumAt(tile.r,tile.c);points*=bonus.letter;wordMultiplier*=bonus.word;}
      letters+=points;
    }
    total+=letters*wordMultiplier;
  }
  return total+(freshTiles.length===7?50:0);
}
function drawRack(){return Array.from({length:7},()=>LETTERS[Math.floor(Math.random()*LETTERS.length)])}
export default function GameWorlds({ageBand,onGuide}:{ageBand:'5–7'|'9–12';onGuide:(s:string)=>void}){const [world,setWorld]=useState<World|null>(null);const [soundEnabled,setSoundEnabled]=useState(()=>{try{return (JSON.parse(localStorage.getItem('ukaegbu-feedback-preferences')||'{}') as {sound?:boolean}).sound??true}catch{return true}});const [accessibleBoardOpen,setAccessibleBoardOpen]=useState(false);const [fen,setFen]=useState(new Chess().fen());const [selected,setSelected]=useState<Square|null>(null);const [moveHistory,setMoveHistory]=useState<string[]>([]);const [chessMode,setChessMode]=useState<'solo'|'local'>('solo');const [opponentThinking,setOpponentThinking]=useState(false);const chessWorkerRef=useRef<Worker|null>(null);const opponentRequestRef=useRef(0);const opponentTimeoutRef=useRef<number|null>(null);const [message,setMessage]=useState('Choose a world to begin your adventure.');const chess=useMemo(()=>new Chess(fen),[fen]);const targets=selected?chess.moves({square:selected,verbose:true}).map(m=>m.to):[];const [rack,setRack]=useState(drawRack);const [activeRack,setActiveRack]=useState<number|null>(null);const [checkingWords,setCheckingWords]=useState(false);const [tiles,setTiles]=useState<{r:number;c:number;l:string}[]>([]);const [turnTiles,setTurnTiles]=useState<{r:number;c:number;l:string}[]>([]);const [wordAxis,setWordAxis]=useState<'row'|'column'|null>(null);const [wordAnchor,setWordAnchor]=useState<{r:number;c:number}|null>(null);const [score,setScore]=useState(0);const [pendingScore,setPendingScore]=useState(0);const [lastPlaced,setLastPlaced]=useState<{r:number;c:number}|null>(null);const holdDeleteTimer=useRef<number|null>(null);const [positions,setPositions]=useState([0,0]);const [owners,setOwners]=useState<number[]>(Array(40).fill(-1));const [houses,setHouses]=useState<number[]>(Array(40).fill(0));const [cash,setCash]=useState([1500,1500]);const [savings,setSavings]=useState([0,0]);const [debt,setDebt]=useState([0,0]);const [turn,setTurn]=useState(0);const [dice,setDice]=useState<number[]>([1,1]);const [rollReady,setRollReady]=useState(true);const title=world==='chess'?'The Chess Kingdom':world==='words'?'The Word Workshop':'The Property City';const wordDictionary=ageBand==='5–7'?WORDS:OLDER_WORDS;
useEffect(()=>{const sync=(event:Event)=>{const preferences=(event as CustomEvent<{sound?:boolean}>).detail;if(typeof preferences?.sound==='boolean')setSoundEnabled(preferences.sound)};window.addEventListener('clubhouse-feedback-preferences-change',sync);return()=>window.removeEventListener('clubhouse-feedback-preferences-change',sync)},[]);
useEffect(()=>()=>{opponentRequestRef.current++;if(opponentTimeoutRef.current!==null)window.clearTimeout(opponentTimeoutRef.current);chessWorkerRef.current?.terminate();chessWorkerRef.current=null},[]);
function toggleGameSound(){const next=!soundEnabled;setSoundEnabled(next);window.dispatchEvent(new CustomEvent('clubhouse-set-feedback-preference',{detail:{key:'sound',value:next}}))}
function gameHaptic(kind:'tap'|'success'='tap'){if(kind==='success'&&soundEnabled)playGameChime('success');const target=document.querySelector<HTMLElement>('.world-canvas-wrap')??(document.activeElement instanceof HTMLElement?document.activeElement:null);window.dispatchEvent(new CustomEvent('clubhouse-feedback-action',{detail:{kind,target}}))}
function selectRack(index:number){if(checkingWords)return;setActiveRack(index);gameHaptic('tap')}
function enter(w:World){setAccessibleBoardOpen(false);setWorld(w);setMessage(w==='chess'?'White moves first. Select a piece, then a highlighted square.':w==='words'?'Choose one of your letter tiles, then place it on the board. Your first word crosses the centre.':'Roll the dice, travel through the city and decide which properties to buy.');}
function stopOpponentWorker(){opponentRequestRef.current++;if(opponentTimeoutRef.current!==null){window.clearTimeout(opponentTimeoutRef.current);opponentTimeoutRef.current=null}chessWorkerRef.current?.terminate();chessWorkerRef.current=null;setOpponentThinking(false)}
function applyOpponentMove(positionFen:string,move:string){
  if(!move){setOpponentThinking(false);setMessage('The Guide could not find a legal move. Start a new game or choose two players.');return}
  try{
    const reply=new Chess(positionFen);
    const played=reply.move(move);
    setMoveHistory(history=>[...history,played.san]);
    setFen(reply.fen());
    setMessage(reply.isCheckmate()?'Checkmate. The Club House Guide wins this round.':reply.isCheck()?'The Guide moved. Your king is in check.':'The Guide played '+move+'. Your turn.');
    setOpponentThinking(false);
    if(reply.isGameOver())gameHaptic('success');
    else {if(soundEnabled)playGameChime('move');gameHaptic('tap')}
  }catch{
    setOpponentThinking(false);
    setMessage('The Guide returned an invalid move. Your board is unchanged; try again.');
  }
}
function askOpponent(position:Chess){
  const depth=ageBand==='9–12'?4:2;
  // If the worker stalls, use a deliberately shallower main-thread fallback so
  // recovery never freezes the learner's board while preserving the full worker search.
  const fallbackDepth=ageBand==='9–12'?2:1;
  const requestId=++opponentRequestRef.current;
  const positionFen=position.fen();
  const fallback=()=>window.setTimeout(()=>{
    if(requestId!==opponentRequestRef.current)return;
    try{applyOpponentMove(positionFen,chooseLocalMove(new Chess(positionFen),fallbackDepth))}
    catch{setOpponentThinking(false);setMessage('The chess opponent is temporarily unavailable. Your game is safe.')}
  },0);
  try{
    chessWorkerRef.current?.terminate();
    const worker=new Worker(new URL('./chess-engine.worker.ts',import.meta.url),{type:'module'});
    chessWorkerRef.current=worker;
    worker.onmessage=(event:MessageEvent<{id:number;move?:string;error?:string}>)=>{
      if(event.data.id!==requestId||requestId!==opponentRequestRef.current)return;
      if(opponentTimeoutRef.current!==null){window.clearTimeout(opponentTimeoutRef.current);opponentTimeoutRef.current=null}
      worker.terminate();
      if(chessWorkerRef.current===worker)chessWorkerRef.current=null;
      if(event.data.move)applyOpponentMove(positionFen,event.data.move);
      else fallback();
    };
    worker.onerror=()=>{
      if(requestId!==opponentRequestRef.current)return;
      if(opponentTimeoutRef.current!==null){window.clearTimeout(opponentTimeoutRef.current);opponentTimeoutRef.current=null}
      worker.terminate();
      if(chessWorkerRef.current===worker)chessWorkerRef.current=null;
      fallback();
    };
    opponentTimeoutRef.current=window.setTimeout(()=>{
      if(requestId!==opponentRequestRef.current)return;
      worker.terminate();
      if(chessWorkerRef.current===worker)chessWorkerRef.current=null;
      opponentTimeoutRef.current=null;
      fallback();
    },7000);
    worker.postMessage({id:requestId,fen:positionFen,depth});
  }catch{chessWorkerRef.current?.terminate();chessWorkerRef.current=null;fallback()}
}
async function chessMove(s:Square){if(chess.isGameOver()||opponentThinking)return;if(!selected){if(chess.get(s)?.color===chess.turn()&&(chessMode==='local'||chess.turn()==='w'))setSelected(s);return}if(targets.includes(s)){const next=new Chess(fen);const played=next.move({from:selected,to:s,promotion:'q'});setMoveHistory(history=>[...history,played.san]);setFen(next.fen());setSelected(null);if(next.isGameOver()){gameHaptic('success');setMessage(next.isCheckmate()?'Checkmate. A brilliant game!':next.isDraw()?'The game is a draw.':'The game has ended.');return}if(soundEnabled)playGameChime('move');gameHaptic('tap');if(chessMode==='solo'&&next.turn()==='b'){setOpponentThinking(true);setMessage('The Club House Guide is choosing a legal move…');askOpponent(next)}else setMessage(next.isCheck()?'Check. The king is under attack.':`${next.turn()==='w'?'White':'Black'} to move.`)}else if(chess.get(s)?.color===chess.turn()&&(chessMode==='local'||chess.turn()==='w'))setSelected(s);else setSelected(null)}
function placeTile(r:number,c:number){
  if(checkingWords)return;
  if(activeRack===null){setMessage('Select a letter tile from your rack first.');return}
  if(tiles.some(t=>t.r===r&&t.c===c)){setMessage('That square is already occupied. Choose another one.');return}
  if(tiles.length===0&&!(r===7&&c===7)){setMessage('Your first letter must start at the centre star.');return}
  if(tiles.length>0&&!tiles.some(t=>Math.abs(t.r-r)+Math.abs(t.c-c)===1)){
    setMessage('Connect the new letter to at least one letter already on the board.');return
  }
  if(wordAnchor){
    const onRow=r===wordAnchor.r&&c!==wordAnchor.c;
    const onColumn=c===wordAnchor.c&&r!==wordAnchor.r;
    if(!wordAxis&&!onRow&&!onColumn){setMessage('Keep this word in one straight row or column.');return}
    if(wordAxis==='row'&&r!==wordAnchor.r||wordAxis==='column'&&c!==wordAnchor.c){setMessage('Keep every new letter on the same row or column.');return}
    if(!wordAxis)setWordAxis(onRow?'row':'column');
  }else{
    setWordAnchor({r,c});
  }
  const letter=rack[activeRack];
  const placed={r,c,l:letter};
  const next=[...tiles,placed];
  setTiles(next);setTurnTiles(old=>[...old,placed]);setLastPlaced({r,c});setRack(old=>old.map((v,i)=>i===activeRack?'':v));
  setPendingScore(s=>s+(VALUES[letter]||1));if(soundEnabled)playGameChime('move');gameHaptic('tap');setActiveRack(null);
  setMessage(letter+' placed. Build a connected word in a row or column, then check it.');
}
function undoLastTile(){
  if(checkingWords)return;
  if(!lastPlaced){setMessage('There is no new tile to remove yet.');return}
  const tile=tiles.find(t=>t.r===lastPlaced.r&&t.c===lastPlaced.c);if(!tile)return;
  const points=VALUES[tile.l]||1;
  const remaining=tiles.filter(t=>t.r!==tile.r||t.c!==tile.c);
  const remainingTurn=turnTiles.filter(t=>t.r!==tile.r||t.c!==tile.c);
  setTiles(remaining);setTurnTiles(remainingTurn);
  if(wordAnchor&&tile.r===wordAnchor.r&&tile.c===wordAnchor.c){setWordAxis(null);setWordAnchor(null)}
  setRack(old=>{const next=[...old];const empty=next.findIndex(value=>!value);if(empty>=0)next[empty]=tile.l;return next});
  setPendingScore(value=>Math.max(0,value-points));
  const previousNew=remainingTurn[remainingTurn.length-1];
  setLastPlaced(previousNew?{r:previousNew.r,c:previousNew.c}:null);
  setMessage('The last letter was removed and returned to your rack.');if(soundEnabled)playGameChime('move');gameHaptic('tap')
}
async function checkWorkshopWord(){
  if(checkingWords)return;
  setCheckingWords(true);
  try{
    if(!turnTiles.length){setMessage("Place at least one new tile before checking your words.");return}
    const lines=formedWordLines(tiles,turnTiles);
    const words=[...new Set(lines.map(line=>line.map(tile=>tile.l).join("").toUpperCase()))];
    if(!words.length){setMessage("Your new letters must form at least one connected word of two or more letters.");return}
    const definitions:string[]=[];
    for(const word of words){
      let definition=wordDictionary[word]||"";
      if(!definition){
        setMessage("Checking "+word+" in the dictionary…");
        try{
          const cacheKey="clubhouse-word-check:"+word.toLowerCase();
          const cached=localStorage.getItem(cacheKey);
          if(cached){const saved=JSON.parse(cached);if(saved.expires>Date.now()&&typeof saved.definition==="string")definition=saved.definition;}
          if(!definition){
            const response=await fetch("https://api.dictionaryapi.dev/api/v2/entries/en/"+encodeURIComponent(word.toLowerCase()),{headers:{Accept:"application/json"},signal:AbortSignal.timeout(6500)});
            if(response.ok){
              const entries=await response.json() as Array<{meanings?:Array<{definitions?:Array<{definition?:string}>}>}>;
              definition=entries.flatMap(entry=>entry.meanings||[]).flatMap(meaning=>meaning.definitions||[]).map(item=>item.definition||"").find(Boolean)||"";
              if(definition)try{localStorage.setItem(cacheKey,JSON.stringify({expires:Date.now()+7*86400000,definition}));}catch{}
            }
          }
        }catch{}
      }
      if(!definition){
        setMessage("The dictionary could not confirm "+word+". Check the spelling or try again when online. Your letters and points have been kept.");
        return;
      }
      definitions.push(word+": "+definition);
    }
    const earned=scoreFormedWords(lines,turnTiles);
    setScore(value=>value+earned);setPendingScore(0);setLastPlaced(null);setTurnTiles([]);setWordAxis(null);setWordAnchor(null);
    setRack(old=>{const replacement=drawRack();return old.map((letter,index)=>letter||replacement[index])});
    setActiveRack(null);
    setMessage(definitions.join(" · ")+" You earned "+earned+" points across "+words.length+" word"+(words.length===1?"":"s")+(turnTiles.length===7?" and a 50-point seven-tile bonus":"")+". Premium squares apply only when first covered.");
    gameHaptic("success");
  }finally{setCheckingWords(false)}
}
function roll(){
  if(!rollReady)return;
  const d=[1+Math.floor(Math.random()*6),1+Math.floor(Math.random()*6)];
  const total=d[0]+d[1],old=positions[turn],land=(old+total)%40;
  const next=[...positions];next[turn]=land;
  const money=[...cash];let outcome='';
  if(old+total>=40){money[turn]+=200;outcome='You passed Start and collected ₦200. ';}
  if(land===30){next[turn]=10;money[turn]-=50;outcome+='Go to Rest. Pay ₦50 and plan your next turn.';}
  else if(owners[land]!==-1&&owners[land]!==turn){
    const rent=Math.max(20,Math.round(PROPERTIES[land][1]*.12))*(1+houses[land]);
    money[turn]-=rent;money[owners[land]]+=rent;
    outcome+='Rent of ₦'+rent.toLocaleString()+' paid to Player '+(owners[land]+1)+'.';
  }else if(PROPERTIES[land][1]>0&&owners[land]===-1){
    outcome+='You reached '+PROPERTIES[land][0]+'. Buy it for ₦'+PROPERTIES[land][1].toLocaleString()+' or pass.';
  }else if(land===4||land===27||land===38){
    const fee=land===38?100:50;money[turn]-=fee;outcome+='City fee of ₦'+fee+' paid.';
  }else if(land===2||land===17||land===32){
    money[turn]+=100;outcome+='Community fund! Collect ₦100.';
  }else if(!outcome)outcome='You reached '+PROPERTIES[land][0]+'.';
  if(money[turn]<0){
    const shortfall=Math.abs(money[turn]);const loans=[...debt];
    loans[turn]+=shortfall;money[turn]=0;setDebt(loans);
    outcome+=' The bank covered the ₦'+shortfall.toLocaleString()+' shortfall as a loan.';
  }
  setPositions(next);setCash(money);setDice(d);
  if(soundEnabled)playGameChime('roll');gameHaptic('tap');
  setRollReady(false);setMessage(outcome.trim());
}
function saveMoney(){if(cash[turn]<100){setMessage('You need at least ₦100 available cash to save.');return}const next=[...cash];next[turn]-=100;const bank=[...savings];bank[turn]+=100;setCash(next);setSavings(bank);setMessage('₦100 moved into savings. Savings earn 2% interest at each turn.');gameHaptic('success')}
function withdrawSavings(){if(savings[turn]<100){setMessage('You need at least ₦100 in savings to withdraw.');return}const next=[...savings];next[turn]-=100;const money=[...cash];money[turn]+=100;setSavings(next);setCash(money);setMessage('₦100 withdrawn from savings.');gameHaptic('success')}
function borrow(){if(debt[turn]>=1000){setMessage('Your voluntary borrowing limit is ₦1,000. Repay some debt before borrowing again.');return}const amount=Math.min(200,1000-debt[turn]);const next=[...cash];const loans=[...debt];next[turn]+=amount;loans[turn]+=amount;setCash(next);setDebt(loans);setMessage('You borrowed ₦'+amount+'. Remember: debt costs 5% interest at each turn.');gameHaptic('success')}
function repayLoan(){if(debt[turn]<=0){setMessage('You have no outstanding loan.');return}const amount=Math.min(200,debt[turn],cash[turn]);if(amount<=0){setMessage('You need available cash to repay a loan.');return}const money=[...cash];money[turn]-=amount;const loans=[...debt];loans[turn]-=amount;setCash(money);setDebt(loans);setMessage('You repaid ₦'+amount+'. Remaining debt: ₦'+loans[turn]+'.');gameHaptic('success')}
function buy(){const i=positions[turn],price=PROPERTIES[i][1];if(price<=0||owners[i]!==-1||cash[turn]<price)return;const own=[...owners];own[i]=turn;const money=[...cash];money[turn]-=price;setOwners(own);setCash(money);setMessage(`${PROPERTIES[i][0]} is yours. Your city is growing.`);gameHaptic('success')}
function build(){const i=positions[turn];if(owners[i]!==turn||houses[i]>=3||cash[turn]<100)return;const h=[...houses];h[i]++;const m=[...cash];m[turn]-=100;setHouses(h);setCash(m);setMessage(`A new building is rising on ${PROPERTIES[i][0]}.`);gameHaptic('success')}function sell(){const i=positions[turn];if(owners[i]!==turn)return;const refund=Math.round(PROPERTIES[i][1]*.8)+houses[i]*50;const own=[...owners];own[i]=-1;const h=[...houses];h[i]=0;const money=[...cash];money[turn]+=refund;setOwners(own);setHouses(h);setCash(money);setMessage(`You sold ${PROPERTIES[i][0]} for ₦${refund.toLocaleString()}. The bank returned 80% of its purchase price and half the building cost.`);gameHaptic('success')}
function endTurn(){const bank=[...savings];const loans=[...debt];const savingsBefore=bank[turn];const debtBefore=loans[turn];bank[turn]=Math.round(savingsBefore*1.02);loans[turn]=Math.round(debtBefore*1.05);const earned=bank[turn]-savingsBefore;const charged=loans[turn]-debtBefore;setSavings(bank);setDebt(loans);setTurn(t=>1-t);setRollReady(true);setMessage('Player '+(turn+1)+' settled the turn: savings earned ₦'+earned.toLocaleString()+' (2%), and loan interest added ₦'+charged.toLocaleString()+' (5%). New balances: savings ₦'+bank[turn].toLocaleString()+', debt ₦'+loans[turn].toLocaleString()+'. Player '+(turn===0?2:1)+', it is your turn.');gameHaptic('success');}
function reset(){if(world==='chess'){stopOpponentWorker();setFen(new Chess().fen());setSelected(null);setMoveHistory([])}if(world==='words'){setTiles([]);setTurnTiles([]);setWordAxis(null);setWordAnchor(null);setRack(drawRack);setScore(0);setPendingScore(0);setActiveRack(null);setLastPlaced(null)}if(world==='city'){setPositions([0,0]);setOwners(Array(40).fill(-1));setHouses(Array(40).fill(0));setCash([1500,1500]);setSavings([0,0]);setDebt([0,0]);setTurn(0);setDice([1,1]);setRollReady(true)}setMessage('A fresh game is ready. Have fun!')}
return <section className="world-hub" aria-label="Game worlds" data-lenis-prevent><div className="world-intro"><span className="world-eyebrow">THE PLAY WORLDS · AGES {ageBand}</span><h2>{world?title:'Choose your world.'}</h2><p>{world?'Explore the space, play at your own pace and use the controls when you need them.':'Three different places to explore. Each one has its own game, rules and interactive world.'}</p></div>{!world?<div className="world-cards"><button className="world-card kingdom" onClick={()=>enter('chess')}><span className="world-art"><span className="castle-tower"/><span className="castle-keep"/><span className="castle-tower"/></span><span className="world-card-copy"><small>STRATEGY · LOGIC</small><strong>The Chess Kingdom</strong><em>Enter the kingdom →</em></span></button><button className="world-card workshop" onClick={()=>enter('words')}><span className="world-art"><span className="word-block">A</span><span className="word-block">W</span><span className="word-block">Z</span></span><span className="world-card-copy"><small>LANGUAGE · VOCABULARY</small><strong>The Word Workshop</strong><em>Enter the workshop →</em></span></button><button className="world-card property" onClick={()=>enter('city')}><span className="world-art"><span className="city-tower"/><span className="city-tower tall"/><span className="city-tower"/></span><span className="world-card-copy"><small>MONEY · PLANNING</small><strong>The Property City</strong><em>Explore the city →</em></span></button></div>:<><div className="world-toolbar"><button className="world-back" aria-label="Return to game selection" onClick={()=>{setWorld(null);setAccessibleBoardOpen(false)}}>Game menu</button><span className="world-turn">{world==='chess'?`${chess.turn()==='w'?'White':'Black'} to move`:world==='words'?`Word score · ${score} · letters ${pendingScore}`:`Player ${turn+1} · ₦${cash[turn].toLocaleString()}`}</span><button className="world-reset" type="button" onClick={()=>window.dispatchEvent(new Event("clubhouse-reset-board-view"))}>Reset view</button><button className="world-reset" onClick={reset}>New game</button><button className="world-reset" type="button" aria-pressed={soundEnabled} onClick={toggleGameSound}>{soundEnabled?"Sound on":"Sound off"}</button></div><div className="world-play-layout"><div className="world-canvas-wrap" role="group" aria-label={`Interactive 3D ${title}. The camera stays steady. Tap pieces, letters, spaces and the game controls to play.`}><Suspense fallback={<div className="world-scene-loading" role="status">Preparing your world…</div>}><WorldScene world={world} fen={fen} selected={selected} targets={targets} onSquare={chessMove} rack={rack} activeRack={activeRack} tiles={tiles} onCell={placeTile} onRack={selectRack} positions={positions} owners={owners} houses={houses}/></Suspense><div className="world-canvas-label">{world==='chess'?'THE CHESS KINGDOM':world==='words'?'THE WORD WORKSHOP':'THE PROPERTY CITY'} <span>DRAG TO ROTATE · PINCH TO ZOOM · TWO-FINGER PAN</span></div></div><aside className="world-panel"><div className="world-message" aria-live="polite"><small>YOUR NEXT MOVE</small><p>{message}</p><button className="world-guide" onClick={()=>onGuide(`Give me one helpful, age-appropriate hint for ${title}. ${message}`)}>Ask the Club House Guide</button></div>{world==='chess'&&<details className="world-accessible" onToggle={e=>setAccessibleBoardOpen(e.currentTarget.open)}><summary>Accessible chess board</summary>{accessibleBoardOpen&&<div className="world-mini-chess">{Array.from({length:8},(_,r)=>Array.from({length:8},(_,c)=>{const sq=('abcdefgh'[c]+(8-r)) as Square;const piece=chess.get(sq);const glyph=piece?({w:{k:'♔',q:'♕',r:'♖',b:'♗',n:'♘',p:'♙'},b:{k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'}}[piece.color][piece.type]):'';return <button key={sq} aria-label={`${sq} ${piece?piece.type:'empty'}`} onClick={()=>chessMove(sq)}>{glyph||'·'}</button>}))}</div>}</details>}{world==='words'&&<details className="world-accessible" onToggle={e=>setAccessibleBoardOpen(e.currentTarget.open)}><summary>Accessible board and letter tiles</summary>{accessibleBoardOpen&&<><div className="world-rack" aria-label="Accessible letter tile controls">{rack.map((letter,index)=><button key={index} disabled={!letter} className={activeRack===index?'active':''} onClick={()=>setActiveRack(index)} aria-label={`Select letter ${letter||'used'} worth ${VALUES[letter]||0} points`}>{letter||'—'}<small>{VALUES[letter]||''}</small></button>)}</div><div className="world-mini-words">{Array.from({length:15},(_,r)=>Array.from({length:15},(_,c)=>{const tile=tiles.find(t=>t.r===r&&t.c===c);return <button key={r+'-'+c} aria-label={`Row ${r+1}, column ${c+1}, ${tile?.l||'empty'}`} onClick={()=>placeTile(r,c)}>{tile?.l||'·'}</button>}))}</div></>}</details>}{world==='city'&&<details className="world-accessible" onToggle={e=>setAccessibleBoardOpen(e.currentTarget.open)}><summary>Accessible property board</summary>{accessibleBoardOpen&&<ol className="world-property-list">{PROPERTIES.map((property,i)=><li key={i} aria-label={`${property[0]}${owners[i]!==-1?`, owned by Player ${owners[i]+1}`:''}${houses[i]?`, ${houses[i]} houses`:''}${positions.includes(i)?', a player is here':''}`}><span>{property[0]}</span><small>{property[1]?'₦'+property[1].toLocaleString():'Special space'}{owners[i]!==-1?` · Player ${owners[i]+1}`:''}{houses[i]?` · ${houses[i]} houses`:''}</small></li>)}</ol>}</details>}{world==='chess'&&<><div className="world-mode-switch" aria-label="Chess opponent"><button className={chessMode==='solo'?'active':''} aria-pressed={chessMode==='solo'} onClick={()=>{stopOpponentWorker();setChessMode('solo');setFen(new Chess().fen());setSelected(null);setMoveHistory([]);setMessage('You play White. The Club House Guide plays Black.')}}>Play the Guide</button><button className={chessMode==='local'?'active':''} aria-pressed={chessMode==='local'} onClick={()=>{stopOpponentWorker();setChessMode('local');setFen(new Chess().fen());setSelected(null);setMoveHistory([]);setMessage('Two-player chess. White moves first.')}}>Two players</button></div><div className="world-stat-row"><span>Turn</span><b>{chess.turn()==='w'?'White':'Black'}</b></div><div className="world-stat-row"><span>Game state</span><b>{chess.isCheckmate()?'Checkmate':chess.isCheck()?'Check':chess.isDraw()?'Draw':'In play'}</b></div><div className="world-chess-history" aria-label="Recent chess moves">{moveHistory.length?moveHistory.slice(-8).map((move,index)=>{const ply=Math.max(0,moveHistory.length-8)+index;return <span key={ply+'-'+move}>{ply%2===0?`${Math.floor(ply/2)+1}. `:''}{move}</span>}):<span>Opening position · White to move</span>}</div><p className="world-help">{opponentThinking?'The Guide is choosing a legal move…':chessMode==='solo'?'You are White. Tap a piece, then choose a glowing destination. The Guide replies as Black.':'Tap a piece for the current player, then choose a glowing destination.'}</p></>}{world==='words'&&<><p className="world-help">Select one of the letter tiles displayed along the front edge of the board, then place it on an empty square. Start at the centre and connect letters. Learning dictionary contains {Object.keys(wordDictionary).length} words.</p><button className="world-action hold-delete" type="button" onPointerDown={()=>{if(holdDeleteTimer.current!==null)window.clearTimeout(holdDeleteTimer.current);holdDeleteTimer.current=window.setTimeout(()=>{undoLastTile();holdDeleteTimer.current=null},650)}} onPointerUp={()=>{if(holdDeleteTimer.current!==null){window.clearTimeout(holdDeleteTimer.current);holdDeleteTimer.current=null}}} onPointerLeave={()=>{if(holdDeleteTimer.current!==null){window.clearTimeout(holdDeleteTimer.current);holdDeleteTimer.current=null}}} onPointerCancel={()=>{if(holdDeleteTimer.current!==null){window.clearTimeout(holdDeleteTimer.current);holdDeleteTimer.current=null}}} onContextMenu={event=>event.preventDefault()} disabled={!lastPlaced||!rack.some(value=>!value)}>Hold to remove last letter</button><button className="world-action" type="button" onClick={()=>void checkWorkshopWord()} disabled={!turnTiles.length||checkingWords}>{checkingWords?"Checking words…":"Check all words"}</button></>}{world==='city'&&<><div className="world-money">{[0,1].map(player=>{const propertyValue=owners.reduce((total,owner,index)=>total+(owner===player?PROPERTIES[index][1]+houses[index]*100:0),0);return <div key={player}><small>PLAYER {player+1} · CASH</small><b>₦{cash[player].toLocaleString()}</b><small>SAVINGS · ₦{savings[player].toLocaleString()} · DEBT · ₦{debt[player].toLocaleString()}</small><small>PROPERTY VALUE · ₦{propertyValue.toLocaleString()}</small><small>NET WORTH · ₦{(cash[player]+savings[player]+propertyValue-debt[player]).toLocaleString()}</small></div>})}</div><section className="world-city-goals" aria-label="Financial learning goals">{[0,1].map(player=>{const propertyValue=owners.reduce((total,owner,index)=>total+(owner===player?PROPERTIES[index][1]+houses[index]*100:0),0);const netWorth=cash[player]+savings[player]+propertyValue-debt[player];const target=ageBand==='5–7'?300:2000;const metric=ageBand==='5–7'?savings[player]:netWorth;const progress=Math.max(0,Math.min(100,metric/target*100));const complete=metric>=target;return <div className="world-city-goal" key={player}><small>PLAYER {player+1} · MONEY MISSION</small><b>{ageBand==='5–7'?'Build savings of ₦300':'Grow net worth to ₦2,000'}</b><div className="world-city-goal-track" role="progressbar" aria-label={`Player ${player+1} mission progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}><span style={{width:progress+'%'}}/></div><p>{complete?'Mission reached. Explain which choices helped.':ageBand==='5–7'?`₦${savings[player].toLocaleString()} saved so far. Put money aside before spending it.`:`₦${netWorth.toLocaleString()} net worth. Compare assets with debt before your next decision.`}</p></div>})}</section><section className="world-city-forecast" aria-label="Your next-turn money forecast"><div><small>{ageBand==='5–7'?'SAVINGS GROWTH':'SAVINGS YIELD · 2%'}</small><b>+₦{Math.round(savings[turn]*.02).toLocaleString()}</b><span>{ageBand==='5–7'?'Your saved money grows a little each turn.':'Estimated interest earned at the next turn.'}</span></div><div><small>{ageBand==='5–7'?'BORROWING COST':'LOAN INTEREST · 5%'}</small><b>−₦{Math.round(debt[turn]*.05).toLocaleString()}</b><span>{ageBand==='5–7'?'Borrowed money costs extra to repay.':'Estimated interest added to your debt next turn.'}</span></div><div><small>RENT POTENTIAL</small><b>₦{owners.reduce((total,owner,index)=>owner===turn?total+Math.max(20,Math.round(PROPERTIES[index][1]*.12))*(1+houses[index]):total,0).toLocaleString()}</b><span>{ageBand==='5–7'?'Rent can help when another player visits your places.':'Estimated rent if the opponent lands on every property you own.'}</span></div></section><div className="world-dice">{dice[0]} <span>+</span> {dice[1]}</div><button className="world-action" disabled={!rollReady} onClick={roll}>Roll the dice</button>{PROPERTIES[positions[turn]][1]>0&&owners[positions[turn]]===-1&&<button className="world-action secondary" onClick={buy} disabled={cash[turn]<PROPERTIES[positions[turn]][1]}>Buy {PROPERTIES[positions[turn]][0]} · ₦{PROPERTIES[positions[turn]][1]}</button>}{owners[positions[turn]]===turn&&<><button className="world-action secondary" onClick={build} disabled={houses[positions[turn]]>=3||cash[turn]<100}>Build here · ₦100</button><button className="world-action secondary" onClick={sell}>Sell property · ₦{(Math.round(PROPERTIES[positions[turn]][1]*.8)+houses[positions[turn]]*50).toLocaleString()}</button></>}<button className="world-action secondary" onClick={saveMoney} disabled={cash[turn]<100}>Save ₦100</button><button className="world-action secondary" onClick={withdrawSavings} disabled={savings[turn]<100}>Withdraw ₦100</button><button className="world-action secondary" onClick={borrow}>Borrow ₦200</button><button className="world-action secondary" onClick={repayLoan} disabled={debt[turn]<=0||cash[turn]<=0}>Repay loan</button><button className="world-action secondary" onClick={endTurn} disabled={rollReady}>End turn & apply interest</button><p className="world-help">Player tokens move around a 40-space city. Compare cash with property value and net worth, weigh purchase costs against future rent, build only when you can afford it, or sell at the bank's stated resale value. Two-player local mode.</p></>}</aside></div></>}<p className="world-footnote">Learning game edition · Word Workshop uses a child-friendly practice dictionary. Property City is a simplified property-trading game, not official Monopoly rules.</p></section>}
