import { Chess } from "chess.js";

const chessTranspositions = new Map<string, { depth: number; score: number }>();
let chessNodes = 0;
const CHESS_NODE_LIMIT = 12000;
function evaluateChess(position:Chess):number{
  const values:Record<string,number>={p:100,n:325,b:340,r:510,q:930,k:20000};
  if(position.isCheckmate())return position.turn()==='w'?-100000:100000;
  if(position.isDraw())return 0;
  const board=position.board();
  const pawnFiles={w:Array(8).fill(0) as number[],b:Array(8).fill(0) as number[]};
  const pawns:{r:number;c:number}[][];
  const pawnSquares:{w:{r:number;c:number}[];b:{r:number;c:number[]}}={w:[],b:[]};
  const bishops={w:0,b:0};
  const kings:{w:{r:number;c:number}|null;b:{r:number;c:number}|null}={w:null,b:null};
  const rooks:{color:'w'|'b';r:number;c:number}[]=[];
  let totalNonKingMaterial=0;
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const piece=board[r][c];if(!piece)continue;
    if(piece.type!=='k')totalNonKingMaterial+=values[piece.type];
    if(piece.type==='p'){pawnFiles[piece.color][c]++;pawnSquares[piece.color].push({r,c});}
    if(piece.type==='b')bishops[piece.color]++;
    if(piece.type==='k')kings[piece.color]={r,c};
    if(piece.type==='r')rooks.push({color:piece.color,r,c});
  }
  const opening=totalNonKingMaterial>4200;
  let score=0;
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const piece=board[r][c];if(!piece)continue;
    const sign=piece.color==='w'?1:-1;
    const centre=7-(Math.abs(3.5-c)+Math.abs(3.5-r));
    const advance=piece.color==='w'?6-r:r-1;
    let positional=0;
    if(piece.type==='p')positional=advance*7+centre*2;
    if(piece.type==='n')positional=centre*11;
    if(piece.type==='b')positional=centre*7;
    if(piece.type==='r')positional=advance*2;
    if(piece.type==='q')positional=centre*2;
    if(piece.type==='k'){
      if(opening){
        const homeRow=piece.color==='w'?7:0;
        positional=(r===homeRow&&(c===2||c===6)?24:0)+(r===homeRow&&c===4?-22:0);
      }else positional=centre*11;
    }
    score+=sign*(values[piece.type]+positional);
  }
  for(const color of ['w','b'] as const){
    const sign=color==='w'?1:-1;
    if(bishops[color]>=2)score+=sign*32;
    for(let file=0;file<8;file++){
      if(pawnFiles[color][file]>1)score-=sign*14*(pawnFiles[color][file]-1);
    }
    for(const pawn of pawnSquares[color]){
      const isolated=!pawnSquares[color].some(other=>Math.abs(other.c-pawn.c)===1);
      if(isolated)score-=sign*12;
      const enemy=color==='w'?'b':'w';
      const passed=!pawnSquares[enemy].some(other=>
        Math.abs(other.c-pawn.c)<=1&&(color==='w'?other.r<pawn.r:other.r>pawn.r)
      );
      if(passed){
        const advance=color==='w'?6-pawn.r:pawn.r-1;
        score+=sign*(10+advance*7);
      }
    }
  }
  for(const rook of rooks){
    const ownPawns=pawnFiles[rook.color][rook.c];
    const enemy=colorOpposite(rook.color);
    const enemyPawns=pawnFiles[enemy][rook.c];
    const sign=rook.color==='w'?1:-1;
    if(ownPawns===0)score+=sign*(enemyPawns===0?16:9);
  }
  for(const color of ['w','b'] as const){
    const king=kings[color];if(!king)continue;
    const sign=color==='w'?1:-1;
    if(opening){
      const homeRow=color==='w'?7:0;
      if(king.r===homeRow&&king.c===4)score-=sign*16;
      const shieldRow=color==='w'?king.r-1:king.r+1;
      const shield=pawnSquares[color].filter(p=>Math.abs(p.c-king.c)<=1&&p.r===shieldRow).length;
      score+=sign*shield*7;
    }
  }
  const mobility=position.moves().length;
  score+=(position.turn()==='w'?1:-1)*mobility*1.1;
  if(position.isCheck())score+=position.turn()==='w'?-34:34;
  return score;
}
function colorOpposite(color:'w'|'b'):'w'|'b'{return color==='w'?'b':'w';}
function quiescenceChess(position:Chess,alpha:number,beta:number,ply=0):number{
  chessNodes++;
  const checked=position.isCheck();
  const standPat=evaluateChess(position);
  if(position.isGameOver()||chessNodes>=CHESS_NODE_LIMIT)return standPat;
  const maximizing=position.turn()==='w';
  // At the quiescence horizon, never score a position with the side to move
  // still in check. Resolve one final layer of legal evasions before evaluating.
  if(ply>=3){
    if(!checked)return standPat;
    const evasions=position.moves({verbose:true});
    if(!evasions.length)return standPat;
    let best= maximizing ? -Infinity : Infinity;
    for(const move of evasions){
      if(chessNodes>=CHESS_NODE_LIMIT)break;
      const next=new Chess(position.fen());next.move(move);
      const score=evaluateChess(next);
      best=maximizing?Math.max(best,score):Math.min(best,score);
    }
    return Number.isFinite(best)?best:standPat;
  }
  if(!checked){
    if(maximizing){if(standPat>=beta)return standPat;alpha=Math.max(alpha,standPat);}
    else{if(standPat<=alpha)return standPat;beta=Math.min(beta,standPat);}
  }
  // At a quiet leaf, continue only forcing captures/promotions. In check, search
  // every legal evasion so the engine never evaluates a king left under attack.
  const moves=position.moves({verbose:true})
    .filter(move=>checked||Boolean(move.captured)||Boolean(move.promotion))
    .sort((a,b)=>{
      const value=(move:typeof a)=>((move.captured?(({p:100,n:320,b:330,r:500,q:900} as Record<string,number>)[move.captured]||0):0)*10)+(move.promotion?800:0);
      return value(b)-value(a);
    });
  let best=checked?(maximizing?-Infinity:Infinity):standPat;
  for(const move of moves){
    const next=new Chess(position.fen());next.move(move);
    const score=quiescenceChess(next,alpha,beta,ply+1);
    best=maximizing?Math.max(best,score):Math.min(best,score);
    if(maximizing)alpha=Math.max(alpha,best);else beta=Math.min(beta,best);
    if(beta<=alpha||chessNodes>=CHESS_NODE_LIMIT)break;
  }
  return best;
}
function searchChess(position:Chess,depth:number,alpha:number,beta:number):number{
  chessNodes++;
  if(position.isGameOver()||chessNodes>=CHESS_NODE_LIMIT)return evaluateChess(position);
  if(depth<=0)return quiescenceChess(position,alpha,beta);
  const key=position.fen();
  const cached=chessTranspositions.get(key);
  if(cached&&cached.depth>=depth)return cached.score;
  const maximizing=position.turn()==='w';
  const moves=position.moves({verbose:true}).sort((a,b)=>{
    const value=(move:typeof a)=>((move.captured?(({p:100,n:320,b:330,r:500,q:900} as Record<string,number>)[move.captured]||0):0)*10)+(move.promotion?800:0)+(move.san.includes('+')?45:0);
    return value(b)-value(a);
  });
  let best=maximizing?-Infinity:Infinity;
  let cutoff=false;
  for(const move of moves){
    const next=new Chess(position.fen());next.move(move);
    const value=searchChess(next,depth-1,alpha,beta);
    best=maximizing?Math.max(best,value):Math.min(best,value);
    if(maximizing)alpha=Math.max(alpha,best);else beta=Math.min(beta,best);
    cutoff=beta<=alpha||chessNodes>=CHESS_NODE_LIMIT;
    if(cutoff)break;
  }
  // A pruned result is only a bound, not an exact score. Cache fully searched nodes only.
  if(!cutoff){
    if(chessTranspositions.size>18000)chessTranspositions.clear();
    chessTranspositions.set(key,{depth,score:best});
  }
  return best;
}
export function chooseLocalMove(position:Chess,depth=2):string{
  const moves=position.moves({verbose:true});
  if(!moves.length)return '';
  chessNodes=0;chessTranspositions.clear();
  let best=moves[0],bestScore=Infinity;
  for(const move of moves){
    const next=new Chess(position.fen());next.move(move);
    const score=searchChess(next,Math.max(1,depth-1),-Infinity,Infinity);
    if(score<bestScore){bestScore=score;best=move;}
    if(chessNodes>=CHESS_NODE_LIMIT)break;
  }
  return best.san;
}
