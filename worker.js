const corsHeaders = (origin, env) => ({
  "Access-Control-Allow-Origin": env.CORS_ORIGIN || origin || "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Vary": "Origin"
});
function json(data, status=200, headers={}) {
  return new Response(JSON.stringify(data), {status, headers:{"Content-Type":"application/json; charset=utf-8", ...headers}});
}
function extractOpenAIText(data) {
  if (data.output_text) return data.output_text;
  return (data.output || []).flatMap(x => x.content || []).filter(x => x.type === "output_text").map(x => x.text).join("\n");
}
async function openAI(env, prompt, images=[]) {
  if (!env.OPENAI_API_KEY) throw new Error("ยังไม่ได้ตั้งค่า OPENAI_API_KEY ใน Worker Secrets");
  const content=[{type:"input_text",text:prompt}, ...images.map(x=>({type:"input_image",image_url:"data:"+x.mimeType+";base64,"+x.base64,detail:"high"}))];
  const res=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{"Authorization":"Bearer "+env.OPENAI_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({model:env.OPENAI_MODEL||"gpt-5.5",input:[{role:"user",content}],max_output_tokens:1800})});
  const data=await res.json();
  if(!res.ok) throw new Error(data.error?.message || "OpenAI API error "+res.status);
  return extractOpenAIText(data);
}
async function gemini(env, prompt, images=[], audio=null) {
  if (!env.GEMINI_API_KEY) throw new Error("ยังไม่ได้ตั้งค่า GEMINI_API_KEY ใน Worker Secrets");
  const parts=[{text:prompt},...images.map(x=>({inlineData:{mimeType:x.mimeType||"image/jpeg",data:x.base64}}))];
  if(audio) parts.push({inlineData:{mimeType:audio.mimeType||"audio/mpeg",data:audio.base64}});
  const model=env.GEMINI_MODEL||"gemini-2.5-flash";
  const res=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+encodeURIComponent(model)+":generateContent?key="+encodeURIComponent(env.GEMINI_API_KEY),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{role:"user",parts}],generationConfig:{temperature:0.35,maxOutputTokens:1800}})});
  const data=await res.json();
  if(!res.ok) throw new Error(data.error?.message || "Gemini API error "+res.status);
  return (data.candidates?.[0]?.content?.parts||[]).map(p=>p.text||"").join("\n").trim();
}
function dataUrlToBase64(value) { const raw=typeof value==="string"?value:(value&&typeof value.dataUrl==="string"?value.dataUrl:(value&&typeof value.url==="string"?value.url:"")); const m=raw.match(/^data:([^;,]+);base64,([\s\S]+)$/); if(!m) throw new Error("รูปภาพต้องอยู่ในรูปแบบ data URL"); return {mimeType:m[1],base64:m[2]}; }
export default {
 async fetch(request, env) {
  const origin=request.headers.get("Origin")||"";
  const headers=corsHeaders(origin,env);
  if(request.method==="OPTIONS") return new Response(null,{status:204,headers});
  if(request.method==="POST" && env.AI_RATE_LIMITER) {
   const key=request.headers.get("CF-Connecting-IP")||"unknown";
   const limit=await env.AI_RATE_LIMITER.limit({key});
   if(!limit.success) return json({error:"ใช้งานถี่เกินไป กรุณารอสักครู่แล้วลองใหม่"},429,headers);
  }
  const url=new URL(request.url);
  if(url.pathname==="/api/health" && request.method==="GET") return json({ok:true,service:"Vlog Studio AI Gateway",providers:{openai:!!env.OPENAI_API_KEY,gemini:!!env.GEMINI_API_KEY},features:["vision","script","transcription","tts"]},200,headers);
  if(request.method!=="POST") return json({error:"Method not allowed"},405,headers);
  try {
   if(url.pathname==="/api/ai") {
    const body=await request.json();
    const provider=body.provider||"auto";
    const prompt=String(body.prompt||"").slice(0,18000);
    if(!prompt) return json({error:"กรุณาระบุคำสั่งให้ AI"},400,headers);
    const images=(body.images||[]).slice(0,8).map(dataUrlToBase64);
    const order=provider==="openai"?["openai"]:provider==="gemini"?["gemini"]:["openai","gemini"];
    let last;
    for(const p of order) {
     try { const text=p==="openai"?await openAI(env,prompt,images):await gemini(env,prompt,images); return json({ok:true,provider:p,text},200,headers); }
     catch(e){last=e;}
    }
    throw last||new Error("ไม่พบผู้ให้บริการ AI ที่ตั้งค่าไว้");
   }
   if(url.pathname==="/api/transcribe") {
    const body=await request.json();
    const audio=body.audio||{};
    if(!audio.base64) return json({error:"ไม่พบไฟล์เสียง"},400,headers);
    if(audio.base64.length>26_000_000) return json({error:"ไฟล์เสียงใหญ่เกินไป กรุณาใช้ไฟล์ไม่เกินประมาณ 18 MB"},413,headers);
    const provider=body.provider||"auto";
    if(provider==="gemini") {
     const text=await gemini(env,"ถอดเสียงในไฟล์นี้เป็นข้อความตามภาษาที่พูด รักษาคำพูดเดิม แบ่งเป็นประโยค อ่านง่าย ไม่สรุปและไม่แต่งเติม",[],audio);
     return json({ok:true,provider:"gemini",text},200,headers);
    }
    if(!env.OPENAI_API_KEY) {
     if(provider==="auto" && env.GEMINI_API_KEY) {
      const text=await gemini(env,"ถอดเสียงในไฟล์นี้เป็นข้อความตามภาษาที่พูด รักษาคำพูดเดิม แบ่งเป็นประโยค อ่านง่าย ไม่สรุปและไม่แต่งเติม",[],audio);
      return json({ok:true,provider:"gemini",text},200,headers);
     }
     throw new Error("ยังไม่ได้ตั้งค่า OPENAI_API_KEY สำหรับการถอดเสียง");
    }
    const bytes=Uint8Array.from(atob(audio.base64),c=>c.charCodeAt(0));
    const form=new FormData();
    form.append("file",new Blob([bytes],{type:audio.mimeType||"audio/mpeg"}),audio.filename||"audio.mp3");
    form.append("model",env.OPENAI_TRANSCRIBE_MODEL||"gpt-transcribe");
    if(body.language) form.append("language",String(body.language));
    const res=await fetch("https://api.openai.com/v1/audio/transcriptions",{method:"POST",headers:{"Authorization":"Bearer "+env.OPENAI_API_KEY},body:form});
    const data=await res.json();
    if(!res.ok) throw new Error(data.error?.message||"Transcription error "+res.status);
    return json({ok:true,provider:"openai",text:data.text||""},200,headers);
   }
   if(url.pathname==="/api/tts") {
    const body=await request.json();
    if(!env.OPENAI_API_KEY) throw new Error("TTS ต้องตั้งค่า OPENAI_API_KEY ใน Worker Secrets");
    const text=String(body.text||"").slice(0,4000);
    if(!text) return json({error:"กรุณาใส่ข้อความเสียงบรรยาย"},400,headers);
    const res=await fetch("https://api.openai.com/v1/audio/speech",{method:"POST",headers:{"Authorization":"Bearer "+env.OPENAI_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({model:env.OPENAI_TTS_MODEL||"gpt-4o-mini-tts",voice:body.voice||"alloy",input:text,format:"mp3"})});
    if(!res.ok) { const e=await res.json().catch(()=>({})); throw new Error(e.error?.message||"TTS error "+res.status); }
    return new Response(res.body,{status:200,headers:{"Content-Type":"audio/mpeg","Access-Control-Allow-Origin":headers["Access-Control-Allow-Origin"],"Access-Control-Allow-Methods":headers["Access-Control-Allow-Methods"],"Access-Control-Allow-Headers":headers["Access-Control-Allow-Headers"],"Vary":"Origin"}});
   }
   return json({error:"Unknown API route"},404,headers);
  } catch(e) { return json({error:e.message||"AI gateway error"},500,headers); }
 }
};