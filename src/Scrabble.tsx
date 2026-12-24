import {useEffect,useMemo,useState} from 'react';

type Tile={id:number;letter:string;points:number};
type Cell={tile:Tile|null;premium?:string};
type Word={word:string;cells:{r:number;c:number}[]};
type Snapshot={board:Cell[][];bag:Tile[];racks:[Tile[],Tile[]];scores:[number,number];turn:number;passes:number;finished:boolean};
const POINTS:Record<string,number>={A:1,B:3,C:3,D:2,E:1,F:4,G:2,H:4,I:1,J:8,K:5,L:1,M:3,N:1,O:1,P:3,Q:10,R:1,S:1,T:1,U:1,V:4,W:4,X:8,Y:4,Z:10};
const DISTRIBUTION:Record<string,number>={A:9,B:2,C:2,D:4,E:12,F:2,G:3,H:2,I:9,J:1,K:1,L:4,M:2,N:6,O:8,P:2,Q:1,R:6,S:4,T:6,U:4,V:2,W:2,X:1,Y:2,Z:1};
const DICTIONARY=new Set('A AN AS AT AM BE BY DO GO HE IF IN IS IT ME MY NO OF ON OR OX SO TO UP US WE ACT ADD AGE AIR ALL AND ANT ANY APE ARM ART ASH ASK BAD BAG BAR BAT BED BEE BEG BET BIG BIT BOX BOY BUS BUT BUY CAB CAN CAP CAR CAT COW CUP CUT DAY DEN DID DIG DOG DRY EAR EAT EGG END EYE FAN FAR FAT FEW FIG FIN FIT FIX FLY FOG FOR FUN GAP GAS GET GUM GUN GUY HAD HAM HAS HAT HER HID HIM HIS HIT HOT HOW ICE INK JAR JET JOB JOY KEY KID KIT LAB LAW LAY LEG LET LIE LIP LOG LOT LOW MAD MAN MAP MAT MAY MEN MET MIX MOM MUD MUG NAP NET NEW NOD NOR NOT NOW NUT OAK ODD OFF OIL OLD ONE OUR OUT OWN OWL PAN PAT PAW PAY PEN PET PIE PIG PIN PIT POT PUT RAG RAN RAT RAW RED RIB RID RIG RIM RIP ROB ROD ROW RUB RUG RUN SAD SAG SAT SAW SAY SEA SEE SET SHE SHY SIN SIP SIR SIT SIX SKY SON SUN TAG TAN TAP TEA TEN THE TIE TIN TIP TOP TOY TRY TWO USE VAN VET VIA WAR WAS WAY WEB WET WHO WHY WIN WIT YES YET YOU ZOO BACK BAKE BALL BANK BARK BARN BASE BATH BEAR BEAT BEEN BELL BELT BEND BEST BIKE BIRD BITE BLUE BOAT BODY BOOK BOOT BORN BOTH BOWL BUSY CAKE CALL CALM CAME CAMP CARD CARE CART CASE CASH CAST CAVE CHAT CHEW CHIP CITY CLAP CLASS CLAY CLEAN CLEAR CLIMB CLOCK CLOSE CLOUD CLUB COAL COAT COLD COME COOK COOL CORN COST CRAB CROP CROW DARK DATE DAWN DEAL DEAR DEEP DEER DESK DIET DIRT DISH DIVE DOES DOLL DONE DOOR DOWN DRAW DREAM DRESS DROP DRUM DUCK DUST EACH EARN EARTH EAST EASY ECHO EDGE ELSE EVEN EVER FACE FACT FAIR FALL FARM FAST FEAR FEEL FEET FELL FELT FILE FILL FILM FIND FINE FIRE FIRM FISH FIVE FLAT FLEW FLIP FLOW FOOD FOOT FORM FREE FROG FROM FUEL FULL GAME GATE GAVE GEAR GIFT GIRL GIVE GLAD GLOW GLUE GOAT GOES GOLD GOLF GONE GOOD GREW GROW GULF HAIR HALF HALL HAND HANG HARD HARM HATE HAVE HEAD HEAR HEAT HELD HELP HERO HERE HIDE HIGH HILL HINT HIRE HOLD HOLE HOME HOPE HORN HORSE HOST HOUR HUGE HUNT IDEA INCH INTO IRON ITEM JACK JAIL JAM JOIN JOKE JUMP JUST KEEN KEEP KEPT KICK KIND KING KNEE KNEW KNOW LACE LACK LADY LAKE LAMP LAND LANE LAST LATE LEAD LEAF LEAN LEAP LEFT LESS LIFE LIFT LIKE LINE LION LIST LIVE LOAD LOAN LOCK LONG LOOK LORD LOSE LOSS LOVE LUCK MADE MAIL MAIN MAKE MALE MALL MANY MARK MASK MASS MATE MATH MEAL MEAN MEAT MEET MELT MENU MESS MILD MILE MILK MIND MINE MISS MIST MODE MOOD MOON MORE MOST MOVE MUCH MUST NAME NEAR NECK NEED NEWS NEXT NICE NINE NODE NONE NOSE NOTE ONCE ONLY OPEN OVEN OVER PACE PACK PAGE PAID PAIN PAIR PALM PANE PARK PART PASS PAST PATH PEAK PICK PILE PINK PIPE PLAN PLAY PLOT PLUG PLUS POEM POET POLE POLL POND POOL POOR PORT POST POUR PRAY PULL PURE PUSH RACE RACK RAIL RAIN RAISE RANK RARE RATE READ REAL REAR RENT REST RICE RICH RIDE RING RISE RISK ROAD ROCK ROLE ROLL ROOF ROOM ROOT ROPE ROSE RULE SAFE SAID SAIL SAKE SALE SALT SAME SAND SAVE SCAN SEAT SEED SEEK SEEM SEEN SELF SELL SEND SENT SHIP SHOE SHOP SHOT SHOW SHUT SICK SIDE SIGN SILK SING SINK SITE SIZE SKIN SLIP SLOW SNOW SOAP SOFT SOIL SOLD SOME SONG SOON SORT SOUL SPOT STAR STAY STEP STOP SUCH SUIT SURE TAKE TALE TALK TALL TANK TAPE TASK TEAM TEAR TELL TEND TENT TERM TEST THAN THAT THEM THEN THEY THIN THIS THUS TIDE TIDY TILE TIME TINY TIRE TOLD TOLL TONE TOOK TOOL TORN TOUR TOWN TREE TRIP TRUE TUBE TUNE TURN TWIN TYPE UNIT UPON USED USER VARY VAST VERY VIEW VOTE WAGE WAIT WAKE WALK WALL WANT WARM WASH WAVE WAYS WEAK WEAR WEEK WELL WENT WERE WEST WHAT WHEN WHOM WIDE WIFE WILD WILL WIND WING WISE WISH WITH WOOD WOOL WORD WORK WORM YARD YEAR YELL YOGA ZERO'.split(' '));
const PREMIUM:Record<string,string>={'0,0':'TW','0,7':'TW','0,14':'TW','7,0':'TW','7,14':'TW','14,0':'TW','14,7':'TW','14,14':'TW','1,1':'DW','2,2':'DW','3,3':'DW','4,4':'DW','7,7':'DW','10,10':'DW','11,11':'DW','12,12':'DW','13,13':'DW','1,13':'DW','2,12':'DW','3,11':'DW','4,10':'DW','10,4':'DW','11,3':'DW','12,2':'DW','13,1':'DW','0,3':'DL','0,11':'DL','2,6':'DL','2,8':'DL','3,0':'DL','3,7':'DL','3,14':'DL','6,2':'DL','6,6':'DL','6,8':'DL','6,12':'DL','7,3':'DL','7,11':'DL','8,2':'DL','8,6':'DL','8,8':'DL','8,12':'DL','11,0':'DL','11,7':'DL','11,14':'DL','12,6':'DL','12,8':'DL','14,3':'DL','14,11':'DL','1,5':'TL','1,9':'TL','5,1':'TL','5,5':'TL','5,9':'TL','5,13':'TL','9,1':'TL','9,5':'TL','9,9':'TL','9,13':'TL','13,5':'TL','13,9':'TL'};
const makeBag=()=>Object.entries(DISTRIBUTION).flatMap(([letter,count])=>Array.from({length:count},(_,i)=>({id:letter.charCodeAt(0)*100+i,letter,points:POINTS[letter]})));
const draw=(source:Tile[],count:number)=>{const bag=[...source],tiles:Tile[]=[];while(tiles.length<count&&bag.length){const i=Math.floor(Math.random()*bag.length);tiles.push(bag.splice(i,1)[0])}return {tiles,bag}};
const emptyBoard=():Cell[][]=>Array.from({length:15},(_,r)=>Array.from({length:15},(_,c)=>({tile:null,premium:PREMIUM[r+','+c]})));
const initial=():Snapshot=>{const d=draw(makeBag(),14),r0=d.tiles.slice(0,7),r1=d.tiles.slice(7,14);return {board:emptyBoard(),bag:d.bag,racks:[r0,r1],scores:[0,0],turn:0,passes:0,finished:false}};
const readWord=(board:Cell[][],r:number,c:number,dr:number,dc:number):Word=>{while(r-dr>=0&&r-dr<15&&c-dc>=0&&c-dc<15&&board[r-dr][c-dc].tile){r-=dr;c-=dc}let word='',cells:{r:number;c:number}[]=[];while(r>=0&&r<15&&c>=0&&c<15&&board[r][c].tile){word+=board[r][c].tile!.letter;cells.push({r,c});r+=dr;c+=dc}return {word,cells}};
const tileValue=(rack:Tile[])=>rack.reduce((n,t)=>n+t.points,0);
type BotPlay={board:Cell[][];score:number;word:string;used:Tile[]};
function bestBotPlay(board:Cell[][],rack:Tile[]):BotPlay|null{
 let best:BotPlay|null=null;
 const words=[...DICTIONARY].filter(w=>w.length>=2&&w.length<=15);
 const empty=board.every(row=>row.every(cell=>!cell.tile));
 const tryWord=(word:string,r0:number,c0:number,dr:number,dc:number)=>{
  const er=r0+(word.length-1)*dr,ec=c0+(word.length-1)*dc;
  if(r0<0||c0<0||er>=15||ec>=15)return;
  const br=r0-dr,bc=c0-dc,ar=er+dr,ac=ec+dc;
  if(br>=0&&br<15&&bc>=0&&bc<15&&board[br][bc].tile)return;
  if(ar>=0&&ar<15&&ac>=0&&ac<15&&board[ar][ac].tile)return;
  const next=board.map(row=>row.map(cell=>({...cell}))),used:Tile[]=[],fresh:{r:number;c:number;tile:Tile}[]=[];
  const pool=new Map<string,Tile[]>();rack.forEach(t=>pool.set(t.letter,[...(pool.get(t.letter)||[]),t]));
  let connected=empty,valid=true;
  for(let i=0;i<word.length;i++){
   const r=r0+i*dr,c=c0+i*dc,existing=board[r][c].tile;
   if(existing){if(existing.letter!==word[i]){valid=false;break}connected=true;continue}
   const tile=pool.get(word[i])?.[used.filter(x=>x.letter===word[i]).length];
   if(!tile){valid=false;break}
   used.push(tile);fresh.push({r,c,tile});next[r][c]={...next[r][c],tile};
   if([[r-1,c],[r+1,c],[r,c-1],[r,c+1]].some(([rr,cc])=>rr>=0&&rr<15&&cc>=0&&cc<15&&board[rr][cc].tile))connected=true;
  }
  if(!valid||!used.length||!connected)return;
  if(empty&&!fresh.some(p=>p.r===7&&p.c===7))return;
  let score=0,main=0,mult=1;
  for(let i=0;i<word.length;i++){
   const r=r0+i*dr,c=c0+i*dc,cell=next[r][c],isFresh=fresh.some(p=>p.r===r&&p.c===c),premium=isFresh?board[r][c].premium:"";
   main+=cell.tile!.points*(premium==="DL"?2:premium==="TL"?3:1);
   if(premium==="DW")mult*=2;if(premium==="TW")mult*=3;
   if(isFresh){
    const cross=readWord(next,r,c,dr===0?1:0,dc===0?1:0);
    if(cross.word.length>1){
     if(!DICTIONARY.has(cross.word)){valid=false;break}
     let sub=0,subMult=1;
     for(const p of cross.cells){const nf=fresh.some(x=>x.r===p.r&&x.c===p.c),pr=nf?board[p.r][p.c].premium:"";sub+=next[p.r][p.c].tile!.points*(pr==="DL"?2:pr==="TL"?3:1);if(pr==="DW")subMult*=2;if(pr==="TW")subMult*=3}
     score+=sub*subMult;
    }
   }
  }
  if(!valid)return;
  score+=main*mult;if(used.length===7&&rack.length===7)score+=50;
  if(!best||score>best.score)best={board:next,score,word,used};
 };
 for(const word of words)for(let r=0;r<15;r++)for(let c=0;c<15;c++){tryWord(word,r,c,0,1);tryWord(word,r,c,1,0)}
 return best;
}


export default function Scrabble(){
 const [game,setGame]=useState<Snapshot>(initial),[pending,setPending]=useState<Record<string,Tile>>({}),[selected,setSelected]=useState<number|null>(null),[history,setHistory]=useState<Snapshot[]>([]),[mode,setMode]=useState<"bot"|"two">("bot"),[botThinking,setBotThinking]=useState(false),[message,setMessage]=useState('You play first. Build a word through the centre star.');
 const rack=game.racks[game.turn];
 useEffect(()=>{
  if(mode!=="bot"||game.turn!==1||game.finished)return;
  setBotThinking(true);
  const timer=window.setTimeout(()=>{
   const play=bestBotPlay(game.board,game.racks[1]);
   setHistory(h=>[...h,structuredClone(game)]);
   if(!play){
    const next:Snapshot={...game,turn:0,passes:game.passes+1};
    if(next.passes>=4){next.finished=true;next.scores=[next.scores[0]-tileValue(next.racks[0]),next.scores[1]-tileValue(next.racks[1])]}
    setGame(next);setMessage(next.finished?"No more plays. Final scores settled.":"The Clubhouse Coach couldn't find a safe play. Your turn!");setBotThinking(false);return;
   }
   const remaining=game.racks[1].filter(t=>!play.used.some(u=>u.id===t.id));
   const drawn=draw(game.bag,play.used.length);
   const next:Snapshot={...game,board:play.board,bag:drawn.bag,racks:[game.racks[0],[...remaining,...drawn.tiles]],scores:[game.scores[0],game.scores[1]+play.score],turn:0,passes:0};
   const finalMessage=finishIfNeeded(next,"Clubhouse Coach played "+play.word+" for "+play.score+" points. Your turn!");
   setGame(next);setMessage(finalMessage);setBotThinking(false);
  },850);
  return()=>window.clearTimeout(timer);
 },[mode,game]);

 const merged=useMemo(()=>game.board.map((row,r)=>row.map((cell,c)=>pending[r+','+c]?{...cell,tile:pending[r+','+c]}:cell)),[game.board,pending]);
 const saveUndo=()=>setHistory(h=>[...h,structuredClone(game)]);
 const place=(r:number,c:number)=>{
  const key=r+','+c;
  if(pending[key]){setGame(g=>({...g,racks:g.racks.map((items,i)=>i===g.turn?[...items,pending[key]]:items) as [Tile[],Tile[]]}));setPending(p=>{const n={...p};delete n[key];return n});setMessage('Tile returned to your rack.');return}
  if(selected===null||game.board[r][c].tile)return;
  const tile=rack.find(t=>t.id===selected);if(!tile)return;
  setPending(p=>({...p,[key]:tile}));setGame(g=>({...g,racks:g.racks.map((items,i)=>i===g.turn?items.filter(t=>t.id!==selected):items) as [Tile[],Tile[]]}));setSelected(null);
 };
 const returnPending=()=>{setGame(g=>({...g,racks:g.racks.map((items,i)=>i===g.turn?[...items,...Object.values(pending)]:items) as [Tile[],Tile[]]}));setPending({});setMessage('Unsubmitted letters returned.');};
 const finishIfNeeded=(next:Snapshot,notice:string)=>{
  if(next.bag.length===0&&next.racks.some(r=>r.length===0)){
   const empty=next.racks.findIndex(r=>r.length===0),other=1-empty,bonus=tileValue(next.racks[other]);
   next.scores[empty]+=bonus;next.scores[other]-=bonus;next.finished=true;
   return notice+' The bag is empty and a player used every tile. Remaining rack points are settled; '+(next.scores[0]===next.scores[1]?'the game is tied.':(next.scores[0]>next.scores[1]?'Player 1':'Player 2')+' wins!');
  }
  if(next.passes>=4){next.finished=true;return notice+' Four turns passed without a word. The game ends; remaining rack points are deducted.';}
  return notice;
 };
 const submit=()=>{
  if(game.finished)return;
  const entries=Object.entries(pending).map(([key,tile])=>{const [r,c]=key.split(',').map(Number);return {r,c,tile}});
  if(!entries.length){setMessage('Place at least one tile before submitting.');return}
  const rows=new Set(entries.map(e=>e.r)),cols=new Set(entries.map(e=>e.c));
  if(rows.size>1&&cols.size>1){setMessage('A turn must place letters in one straight row or column.');return}
  const horizontal=rows.size===1;
  entries.sort((a,b)=>horizontal?a.c-b.c:a.r-b.r);
  const first=game.board.every(row=>row.every(cell=>!cell.tile));
  if(first&&!pending['7,7']){setMessage('Your first word must cover the centre star.');return}
  const lineStart=horizontal?entries[0].c:entries[0].r,lineEnd=horizontal?entries[entries.length-1].c:entries[entries.length-1].r,fixed=horizontal?entries[0].r:entries[0].c;
  for(let n=lineStart;n<=lineEnd;n++){const r=horizontal?fixed:n,c=horizontal?n:fixed;if(!merged[r][c].tile){setMessage('There is a gap in your word. Fill every square between its ends.');return}}
  if(!first&&!entries.some(e=>[[e.r-1,e.c],[e.r+1,e.c],[e.r,e.c-1],[e.r,e.c+1]].some(([r,c])=>r>=0&&r<15&&c>=0&&c<15&&game.board[r][c].tile))){setMessage('Your play must touch a letter already on the board.');return}
  const words:Word[]=[];
  const add=(w:Word)=>{if(w.word.length>1&&!words.some(x=>x.cells.map(p=>p.r+','+p.c).join('|')===w.cells.map(p=>p.r+','+p.c).join('|')))words.push(w)};
  if(entries.length===1){add(readWord(merged,entries[0].r,entries[0].c,0,1));add(readWord(merged,entries[0].r,entries[0].c,1,0));}
  else {
   add(readWord(merged,entries[0].r,entries[0].c,horizontal?0:1,horizontal?1:0));
   for(const e of entries)add(readWord(merged,e.r,e.c,horizontal?1:0,horizontal?0:1));
  }
  if(!words.length){setMessage('Every play must form a word of at least two letters.');return}
  const invalid=words.filter(w=>!DICTIONARY.has(w.word));
  if(invalid.length){setMessage('Not in the clubhouse practice dictionary: '+invalid.map(w=>w.word).join(', ')+'. Try another word.');return}
  let points=0;
  for(const word of words){let subtotal=0,multiplier=1;for(const p of word.cells){const fresh=Boolean(pending[p.r+','+p.c]),cell=merged[p.r][p.c],premium=fresh?game.board[p.r][p.c].premium:'';subtotal+=cell.tile!.points*(premium==='DL'?2:premium==='TL'?3:1);if(premium==='DW')multiplier*=2;if(premium==='TW')multiplier*=3;}points+=subtotal*multiplier;}
  if(entries.length===7&&entries.length===game.racks[game.turn].length)points+=50;
  saveUndo();
  const drawn=draw(game.bag,entries.length),next:Snapshot={...game,board:merged,bag:drawn.bag,racks:game.racks.map((items,i)=>i===game.turn?[...items,...drawn.tiles]:items) as [Tile[],Tile[]],scores:game.scores.map((n,i)=>i===game.turn?n+points:n) as [number,number],turn:1-game.turn,passes:0};
  const notice=words.map(w=>w.word).join(' + ')+' accepted · '+points+' points. Player '+(2-game.turn)+' to play.';
  const finalMessage=finishIfNeeded(next,notice);
  setGame(next);setPending({});setSelected(null);setMessage(finalMessage);
 };
 const pass=()=>{if(game.finished)return;saveUndo();const next={...game,turn:1-game.turn,passes:game.passes+1};if(next.passes>=4){next.finished=true;next.scores=[next.scores[0]-tileValue(next.racks[0]),next.scores[1]-tileValue(next.racks[1])];const winner=next.scores[0]===next.scores[1]?'The game is tied.':(next.scores[0]>next.scores[1]?'Player 1':'Player 2')+' wins!';setMessage('Four consecutive passes. Remaining rack points have been deducted. '+winner);}else setMessage('Player '+(game.turn+1)+' passes. Player '+(2-game.turn)+' to play.');setGame(next);setPending({});setSelected(null);};
 const undo=()=>{const last=history[history.length-1];if(!last)return;setGame(last);setHistory(h=>h.slice(0,-1));setPending({});setSelected(null);setMessage('Previous turn restored.');};
 const reset=()=>{setGame(initial());setPending({});setSelected(null);setHistory([]);setBotThinking(false);setMessage(mode==="bot"?"New game. You play against the Clubhouse Coach.":"New two-player game.");};
 const changeMode=(m:"bot"|"two")=>{setMode(m);setGame(initial());setPending({});setSelected(null);setHistory([]);setBotThinking(false);setMessage(m==="bot"?"You play first against the Clubhouse Coach.":"Two players share this board.");};
 return <div className="scrabble-game">
  <div className="scrabble-head"><div className="scrabble-mode"><button type="button" className={mode==="bot"?"selected":""} onClick={()=>changeMode("bot")}>Play the coach</button><button type="button" className={mode==="two"?"selected":""} onClick={()=>changeMode("two")}>Two players</button></div><div className="scrabble-score">{game.scores.map((score,i)=><div className={game.turn===i?'turn-active':''} key={i}>{i===0?"YOU":mode==="bot"?"CLUBHOUSE COACH":"PLAYER 2"}<b>{score}</b></div>)}</div></div>
  <p className="scrabble-message" aria-live="polite">{botThinking?"The Clubhouse Coach is studying the board…":message}</p>
  <div className="scrabble-board" role="grid" aria-label="Scrabble board">{game.board.map((row,r)=>row.map((cell,c)=>{const tile=pending[r+','+c]||cell.tile;return <button key={r+'-'+c} type="button" role="gridcell" aria-label={'row '+(r+1)+' column '+(c+1)+(tile?', '+tile.letter:'')} disabled={game.finished||botThinking||(mode==="bot"&&game.turn===1)||Boolean(cell.tile)||!pending[r+','+c]&&selected===null} className={'scrabble-cell '+(tile?'has-tile':cell.premium?.toLowerCase()||'')+(pending[r+','+c]?' provisional':'')} onClick={()=>place(r,c)}>{tile?<><b>{tile.letter}</b><small>{tile.points}</small></>:<span>{r===7&&c===7?'✦':cell.premium||''}</span>}</button>}))}</div>
  <p className="scrabble-rack-label">{game.turn===0?"YOUR LETTERS":mode==="bot"?"COACH IS THINKING":"PLAYER 2 · LETTERS"}</p>
  <div className="scrabble-rack">{rack.map(tile=><button type="button" key={tile.id} aria-label={tile.letter+' tile, '+tile.points+' points'} className={selected===tile.id?'tile-selected':''} disabled={game.finished||botThinking||(mode==="bot"&&game.turn===1)} onClick={()=>setSelected(tile.id)}><b>{tile.letter}</b><small>{tile.points}</small></button>)}</div>
  <div className="scrabble-actions"><button type="button" onClick={submit} disabled={game.finished||botThinking||(mode==="bot"&&game.turn===1)||!Object.keys(pending).length}>Submit word</button><button type="button" onClick={returnPending} disabled={!Object.keys(pending).length||game.finished||botThinking}>Take back tiles</button><button type="button" onClick={pass} disabled={game.finished||botThinking||(mode==="bot"&&game.turn===1)||Object.keys(pending).length>0}>Pass turn</button><button type="button" onClick={undo} disabled={!history.length||botThinking}>Undo turn</button><button type="button" onClick={reset}>New game</button></div>
  <p className="scrabble-rules">Each player has a separate rack. DL = double letter · TL = triple letter · DW = double word · TW = triple word. The Clubhouse Coach chooses from the built-in practice dictionary using board connections, cross-words and tile values. This is a learning word game, not an official tournament dictionary.</p>
  {game.finished&&<p className="scrabble-message" role="status">Game complete. Final scores: Player 1 {game.scores[0]} · Player 2 {game.scores[1]}.</p>}
 </div>;
}
