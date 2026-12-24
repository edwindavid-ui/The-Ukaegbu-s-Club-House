interface Env { ASSETS: Fetcher; GEMINI_API_KEY?: string }
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
async function gemini(env:Env,model:string,body:unknown){if(!env.GEMINI_API_KEY)throw new Error('Gemini is not configured yet. Add GEMINI_API_KEY as a Cloudflare Worker secret.');const res=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':env.GEMINI_API_KEY},body:JSON.stringify(body)});const data:any=await res.json();if(!res.ok)throw new Error(data.error?.message||'Gemini request failed.');return data}
export default {async fetch(request:Request,env:Env):Promise<Response>{
 const url=new URL(request.url);if(!url.pathname.startsWith('/api/'))return env.ASSETS.fetch(request);
 if(request.method!=='POST')return json({error:'Use POST for this endpoint.'},405);
 if(!['/api/tutor','/api/voice'].includes(url.pathname))return json({error:'Not found.'},404);
 const length=Number(request.headers.get('content-length')||0);if(length>12000)return json({error:'Request is too large.'},413);
 let body:any;try{body=await request.json()}catch{return json({error:'Invalid JSON.'},400)}
 try{
  if(url.pathname==='/api/tutor'){
   const question=String(body.question||'').trim().slice(0,600);if(!question)return json({error:'Write a question first.'},400);
   const age=body.ageBand==='5–7'?'5–7':'9–12',lesson=String(body.lesson||'').slice(0,350),game=String(body.game||'').slice(0,100);
   const prompt='You are a warm, patient learning companion inside The Ukaegbu’s Club House for children aged '+age+'. Explain in age-appropriate language, use short clear sentences, define new words, ask one small follow-up question when useful. Stay within school learning and game strategy. Do not request or reveal personal data, do not discuss adult topics, and do not pretend to be a human or a parent. If asked for an answer to homework, teach the reasoning instead of simply doing all the work. Current lesson: '+lesson+'. Current game: '+game+'. Child question: '+question;
   const result=await gemini(env,'gemini-2.5-flash',{contents:[{role:'user',parts:[{text:prompt}]}],generationConfig:{temperature:.55,maxOutputTokens:450}});
   const answer=result.candidates?.[0]?.content?.parts?.map((p:any)=>p.text||'').join('').trim();if(!answer)throw new Error('Gemini did not return a text answer.');return json({answer});
  }
  const text=String(body.text||'').trim().slice(0,650);if(!text)return json({error:'Provide a word or short passage to read.'},400);
  const result=await gemini(env,'gemini-2.5-flash-preview-tts',{contents:[{parts:[{text:'Read the following text exactly. Speak clearly and warmly for a young learner. Use a steady pace and careful English pronunciation. Text: '+text}]}],generationConfig:{responseModalities:['AUDIO'],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:'Aoede'}}}}});
  const audio=result.candidates?.[0]?.content?.parts?.find((p:any)=>p.inlineData?.data)?.inlineData?.data;if(!audio)throw new Error('Gemini returned no speech audio.');return json({audio});
 }catch(e){return json({error:e instanceof Error?e.message:'Gemini service error.'},503)}
}};
