interface AssetBinding { fetch(request:Request):Promise<Response> }
interface Env { ASSETS:AssetBinding; GEMINI_API_KEY?:string }
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
async function googleRequest(env:Env,path:string,body:unknown){
 if(!env.GEMINI_API_KEY)throw new Error('Gemini is not configured. Add GEMINI_API_KEY as a Cloudflare Worker secret.');
 const res=await fetch('https://generativelanguage.googleapis.com/v1beta/'+path,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':env.GEMINI_API_KEY},body:JSON.stringify(body)});
 const data:any=await res.json();if(!res.ok)throw new Error(data.error?.message||'Gemini request failed.');return data;
}
export default {async fetch(request:Request,env:Env):Promise<Response>{
 const url=new URL(request.url);
 if(url.pathname==='/api/health'&&request.method==='GET')return json({ok:true,geminiConfigured:Boolean(env.GEMINI_API_KEY),routes:['/api/tutor','/api/voice','/api/chess-opponent']});
 if(!url.pathname.startsWith('/api/'))return env.ASSETS.fetch(request);
 if(request.method!=='POST')return json({error:'Use POST for this endpoint.'},405);
 if(!['/api/tutor','/api/voice','/api/chess-opponent'].includes(url.pathname))return json({error:'Not found.'},404);
 let raw='';try{raw=await request.text()}catch{return json({error:'Could not read request.'},400)}
 if(new TextEncoder().encode(raw).byteLength>12000)return json({error:'Request is too large.'},413);
 let body:any;try{body=JSON.parse(raw)}catch{return json({error:'Invalid JSON.'},400)}
 try{
  if(url.pathname==='/api/chess-opponent'){
   const fen=String(body.fen||'').slice(0,120),moves=Array.isArray(body.legalMoves)?body.legalMoves.slice(0,80).map((m:any)=>String(m).slice(0,8)):[];
   if(!fen||!moves.length)return json({error:'A chess position and legal moves are required.'},400);
   const prompt='You are the Black-side chess opponent in a friendly educational game for a child aged '+(body.ageBand==='5–7'?'5–7':'9–12')+'. Choose exactly one move from this legal move list: '+JSON.stringify(moves)+'. Position (FEN): '+fen+'. Play sensibly but kindly. You MUST return only JSON with key move whose value is exactly one of the supplied legal moves.';
   const data:any=await googleRequest(env,'models/gemini-2.5-flash:generateContent',{contents:[{role:'user',parts:[{text:prompt}]}],generationConfig:{temperature:.2,maxOutputTokens:80,responseMimeType:'application/json'}});
   const rawMove=data.candidates?.[0]?.content?.parts?.map((p:any)=>p.text||'').join('').trim()||'';
   let move='';try{move=JSON.parse(rawMove).move}catch{}
   if(!moves.includes(move))move=moves[Math.floor(Math.random()*moves.length)];
   return json({move,source:moves.includes(move)?'gemini-or-legal-fallback':'fallback'});
  }
  if(url.pathname==='/api/tutor'){
   const question=String(body.question||'').trim().slice(0,600);if(!question)return json({error:'Write a question first.'},400);
   const age=body.ageBand==='5–7'?'5–7':'9–12',lesson=String(body.lesson||'').slice(0,350),game=String(body.game||'').slice(0,100);
   const prompt='You are a warm, patient learning companion inside The Ukaegbu’s Club House for children aged '+age+'. Explain with short, age-appropriate sentences, define new words and use an encouraging tone. For pronunciation questions, give syllable breaks and simple sound guidance. For game questions, teach strategy without making moves secretly. Ask one helpful follow-up question when useful. Stay within school learning and the current game. Never request a child’s name, location, contact details or other personal information. Do not pretend to be human. Teach homework reasoning rather than simply completing assignments. Current lesson: '+lesson+'. Current game: '+game+'. Child question: '+question;
   const data:any=await googleRequest(env,'models/gemini-2.5-flash:generateContent',{contents:[{role:'user',parts:[{text:prompt}]}],generationConfig:{temperature:.45,maxOutputTokens:450}});
   const answer=data.candidates?.[0]?.content?.parts?.map((p:any)=>p.text||'').join('').trim();if(!answer)throw new Error('Gemini did not return a text answer.');return json({answer});
  }
  const text=String(body.text||'').trim().slice(0,650);if(!text)return json({error:'Provide a word or short passage to read.'},400);
  const data:any=await googleRequest(env,'models/gemini-2.5-flash-preview-tts:generateContent',{contents:[{role:'user',parts:[{text:'Read the following text exactly. Speak clearly and warmly for a young learner, with careful English pronunciation and a gentle, steady pace. Text: '+text,speechMetadata:{style:'Warm, clear, encouraging teacher voice. Precise pronunciation, unhurried pace.'}}]}],generationConfig:{responseModalities:['AUDIO'],speechConfig:{voiceConfig:{voice:'Kore'}}}});
  const part=data.candidates?.[0]?.content?.parts?.find((p:any)=>p.inlineData?.data);
  if(!part?.inlineData?.data)throw new Error('Gemini returned no speech audio.');
  return json({audio:part.inlineData.data,mimeType:part.inlineData.mimeType||'audio/wav'});
 }catch(e){return json({error:e instanceof Error?e.message:'Gemini service error.'},503)}
}};
