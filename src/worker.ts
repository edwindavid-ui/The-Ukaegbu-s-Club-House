interface AssetBinding { fetch(request: Request): Promise<Response> }
interface Env { ASSETS: AssetBinding; GEMINI_API_KEY?: string }
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
async function gemini(env:Env,body:unknown){
 if(!env.GEMINI_API_KEY)throw new Error("Gemini is not configured. Add GEMINI_API_KEY as a Cloudflare Worker secret.");
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
 try{
  const res=await fetch("https://generativelanguage.googleapis.com/v1beta/interactions",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":env.GEMINI_API_KEY},body:JSON.stringify(body),signal:controller.signal});
  const data:any=await res.json().catch(()=>({}));
  if(!res.ok)throw new Error(data.error?.message||"Gemini request failed ("+res.status+").");
  return data;
 }finally{clearTimeout(timer)}
}
function outputText(data:any){return data.steps?.filter((s:any)=>s.type==="model_output").flatMap((s:any)=>s.content||[]).filter((p:any)=>p.type==="text").map((p:any)=>p.text||"").join("").trim()||""}
export default{
 async fetch(request:Request,env:Env):Promise<Response>{
  const url=new URL(request.url);
  if(url.pathname==="/api/health"&&request.method==="GET")return json({ok:true,geminiConfigured:Boolean(env.GEMINI_API_KEY),routes:["/api/tutor","/api/voice","/api/chess-opponent","/api/live-token"],liveModel:"gemini-live-1",model:"gemini-helium",ttsModel:"gemini-3.8-flash-tts"});
  if(!url.pathname.startsWith("/api/"))return env.ASSETS.fetch(request);
  if(request.method!=="POST")return json({error:"Use POST for this endpoint."},405);
  if(!["/api/tutor","/api/voice","/api/chess-opponent","/api/live-token"].includes(url.pathname))return json({error:"Not found."},404);
  let raw="";try{raw=await request.text()}catch{return json({error:"Could not read request."},400)}
  if(new TextEncoder().encode(raw).byteLength>12000)return json({error:"Request is too large."},413);
  let body:any;try{body=JSON.parse(raw)}catch{return json({error:"Invalid JSON."},400)}
  try{
   if(url.pathname==="/api/live-token"){
    const origin=request.headers.get("Origin");
    if(origin&&origin!==url.origin)return json({error:"This request is not allowed from this website."},403);
    const age=body.ageBand==="5–7"?"5–7":"9–12";
    const lesson=String(body.lesson||"").slice(0,160);
    const game=String(body.game||"").slice(0,100);
    const instruction="You are the warm, safe, patient spoken learning companion inside The Ukaegbu’s Club House for a child aged "+age+". Speak naturally in clear, simple English. Keep each reply short (usually 1–3 sentences), encourage the child to explain their thinking, and ask one small follow-up question when helpful. Explain the current topic with age-appropriate examples. Current lesson: "+lesson+". Current activity: "+game+". Do not ask for or repeat personal information, names, addresses, school names, contact details or secrets. Never ask the child to leave the app, keep secrets from caregivers, or treat you as a human friend. For anything unsafe or distressing, calmly tell the child to speak to a trusted adult. Do not give medical, legal or financial advice. No tools or external actions.";
    const expires=new Date(Date.now()+30*60*1000).toISOString();
    const newSessionExpires=new Date(Date.now()+60*1000).toISOString();
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
    let tokenData:any;
    try{
     const response=await fetch("https://generativelanguage.googleapis.com/v1beta/auth_tokens",{
      method:"POST",
      headers:{"Content-Type":"application/json","x-goog-api-key":env.GEMINI_API_KEY||""},
      body:JSON.stringify({
       uses:1,
       expireTime:expires,
       newSessionExpireTime:newSessionExpires,
       bidiGenerateContentSetup:{
        model:"models/gemini-live-1",
        generationConfig:{responseModalities:["AUDIO"],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:"Kore"}},languageCode:"en-US"}},
        inputAudioTranscription:{},
        outputAudioTranscription:{},
        systemInstruction:{parts:[{text:instruction}]},
        sessionResumption:{}
       }
      }),
      signal:controller.signal
     });
     tokenData=await response.json().catch(()=>({}));
     if(!response.ok)throw new Error(tokenData.error?.message||"Gemini could not create a secure voice session ("+response.status+").");
    }finally{clearTimeout(timer)}
    if(!tokenData.name)throw new Error("Gemini did not return a temporary voice token.");
    return json({token:tokenData.name,model:"gemini-live-1",expiresAt:expires});
   }
   if(url.pathname==="/api/chess-opponent"){
    const fen=String(body.fen||"").slice(0,120),moves=Array.isArray(body.legalMoves)?body.legalMoves.slice(0,80).map((m:any)=>String(m).slice(0,8)):[];
    if(!fen||!moves.length)return json({error:"A chess position and legal moves are required."},400);
    const prompt="You are the Black-side chess opponent in a friendly educational game for a child aged "+(body.ageBand==="5–7"?"5–7":"9–12")+". Choose exactly one move from this legal move list: "+JSON.stringify(moves)+". Position (FEN): "+fen+". Play sensibly but kindly. Return only JSON with key move whose value is exactly one supplied legal move.";
    const data=await gemini(env,{model:"gemini-helium",store:false,input:prompt});
    let move="";try{move=JSON.parse(outputText(data)).move}catch{}
    if(!moves.includes(move))return json({move:moves[Math.floor(Math.random()*moves.length)],source:"legal-fallback"});
    return json({move,source:"gemini"});
   }
   if(url.pathname==="/api/tutor"){
    const question=String(body.question||"").trim().slice(0,600);if(!question)return json({error:"Write a question first."},400);
    const age=body.ageBand==="5–7"?"5–7":"9–12",lesson=String(body.lesson||"").slice(0,350),game=String(body.game||"").slice(0,100);
    const prompt="You are a warm, patient learning companion inside The Ukaegbu’s Club House for children aged "+age+". Explain with short, age-appropriate sentences, define new words and use an encouraging tone. For pronunciation questions, give syllable breaks and simple sound guidance. For game questions, teach strategy without making moves secretly. Ask one helpful follow-up question when useful. Stay within school learning and the current game. Never request a child’s name, location, contact details or other personal information. Do not pretend to be human. Teach homework reasoning rather than simply completing assignments. Current lesson: "+lesson+". Current game: "+game+". Child question: "+question;
    const data=await gemini(env,{model:"gemini-helium",store:false,input:prompt});
    const answer=outputText(data);if(!answer)throw new Error("Gemini did not return a text answer.");return json({answer});
   }
   const spokenText=String(body.text||"").trim().slice(0,650);if(!spokenText)return json({error:"Provide a word or short passage to read."},400);
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
   let speech:any;
   try{
    const res=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent",{
     method:"POST",
     headers:{"Content-Type":"application/json","x-goog-api-key":env.GEMINI_API_KEY||""},
     body:JSON.stringify({
      contents:[{role:"user",parts:[{text:spokenText,speechMetadata:{style:"Warm, clear, friendly English narration for a young learner. Gentle steady pace, natural pauses and careful pronunciation."}}]}],
      generationConfig:{responseModalities:["AUDIO"],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:"Kore"}}}}
     }),
     signal:controller.signal
    });
    speech=await res.json().catch(()=>({}));
    if(!res.ok)throw new Error(speech.error?.message||"Gemini speech request failed ("+res.status+").");
   }finally{clearTimeout(timer)}
   const audioPart=speech.candidates?.[0]?.content?.parts?.find((part:any)=>part.inlineData?.data)?.inlineData;
   if(!audioPart?.data)throw new Error("Gemini returned no speech audio.");
   return json({audio:audioPart.data,mimeType:audioPart.mimeType||"audio/wav"});
  }catch(e){const message=e instanceof Error?e.message:"Gemini service error.";return json({error:message.includes("aborted")?"Gemini took too long to respond. Please try again.":message},503)}
 }
};
